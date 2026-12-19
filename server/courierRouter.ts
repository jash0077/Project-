import { and, count, desc, eq, gte, like, lte, or } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb, getUserByOpenId } from "./db";
import { parcelStatusEvents, parcels, parcelStatusValues, users, type ParcelStatus } from "../drizzle/schema";

const statusSchema = z.enum(parcelStatusValues);
const phoneSchema = z.string().trim().min(7).max(32).regex(/^[+()\-\s\d]+$/, "Enter a valid phone number.");
const bookingInput = z.object({
  senderName: z.string().trim().min(2).max(160),
  senderPhone: phoneSchema,
  senderAddress: z.string().trim().min(8).max(2000),
  recipientName: z.string().trim().min(2).max(160),
  recipientPhone: phoneSchema,
  recipientAddress: z.string().trim().min(8).max(2000),
  parcelDescription: z.string().trim().min(2).max(240),
  weightGrams: z.number().int().min(1).max(100000),
  serviceLevel: z.enum(["standard", "express"]),
});

const transitions: Record<ParcelStatus, readonly ParcelStatus[]> = {
  booked: ["pickup_scheduled", "picked_up", "cancelled"],
  pickup_scheduled: ["picked_up", "delivery_failed", "cancelled"],
  picked_up: ["in_transit", "delivery_failed"],
  in_transit: ["out_for_delivery", "delivery_failed"],
  out_for_delivery: ["delivered", "delivery_failed", "in_transit"],
  delivery_failed: ["out_for_delivery", "in_transit", "cancelled"],
  delivered: [],
  cancelled: [],
};

export function canTransition(from: ParcelStatus, to: ParcelStatus) {
  return transitions[from].includes(to);
}

async function requireOperationsRole(openId: string) {
  const account = await getUserByOpenId(openId);
  if (!account) throw new TRPCError({ code: "UNAUTHORIZED", message: "Sign in to continue." });
  if (account.role !== "admin" && account.courierRole !== "staff") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Courier staff access is required." });
  }
  return account;
}

async function newTrackingNumber(db: NonNullable<Awaited<ReturnType<typeof getDb>>>) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate = `CP${randomBytes(5).toString("hex").toUpperCase()}`;
    const found = await db.select({ id: parcels.id }).from(parcels).where(eq(parcels.trackingNumber, candidate)).limit(1);
    if (!found.length) return candidate;
  }
  throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Could not create a tracking reference. Please try again." });
}

export const courierRouter = router({
  dashboard: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "The parcel database is not available." });
    const account = await getUserByOpenId(ctx.user.openId);
    if (!account) throw new TRPCError({ code: "UNAUTHORIZED" });
    const operations = account.role === "admin" || account.courierRole === "staff";
    const base = operations ? [] : [eq(parcels.customerId, account.id)];
    const [totalRows, activeRows, deliveredRows] = await Promise.all([
      db.select({ value: count() }).from(parcels).where(base.length ? and(...base) : undefined),
      db.select({ value: count() }).from(parcels).where(and(...base, or(eq(parcels.status, "booked"), eq(parcels.status, "pickup_scheduled"), eq(parcels.status, "picked_up"), eq(parcels.status, "in_transit"), eq(parcels.status, "out_for_delivery")))),
      db.select({ value: count() }).from(parcels).where(and(...base, eq(parcels.status, "delivered"))),
    ]);
    return { total: totalRows[0]?.value ?? 0, active: activeRows[0]?.value ?? 0, delivered: deliveredRows[0]?.value ?? 0, role: account.role === "admin" ? "admin" : account.courierRole };
  }),

  list: protectedProcedure.input(z.object({
    query: z.string().trim().max(100).optional(),
    status: statusSchema.optional(),
    from: z.string().date().optional(),
    to: z.string().date().optional(),
  }).optional()).query(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "The parcel database is not available." });
    const account = await getUserByOpenId(ctx.user.openId);
    if (!account) throw new TRPCError({ code: "UNAUTHORIZED" });
    const isOps = account.role === "admin" || account.courierRole === "staff";
    const filters = [];
    if (!isOps) filters.push(eq(parcels.customerId, account.id));
    if (input?.status) filters.push(eq(parcels.status, input.status));
    if (input?.from) filters.push(gte(parcels.createdAt, new Date(`${input.from}T00:00:00.000Z`)));
    if (input?.to) filters.push(lte(parcels.createdAt, new Date(`${input.to}T23:59:59.999Z`)));
    if (input?.query) {
      const q = `%${input.query.replace(/[\\%_]/g, "\\$&")}%`;
      filters.push(or(like(parcels.trackingNumber, q), like(parcels.recipientName, q), like(parcels.senderName, q))!);
    }
    const rows = await db.select({
      id: parcels.id, trackingNumber: parcels.trackingNumber, customerId: parcels.customerId,
      senderName: parcels.senderName, recipientName: parcels.recipientName,
      recipientAddress: parcels.recipientAddress, parcelDescription: parcels.parcelDescription,
      weightGrams: parcels.weightGrams, serviceLevel: parcels.serviceLevel, status: parcels.status,
      createdAt: parcels.createdAt, updatedAt: parcels.updatedAt,
    }).from(parcels).where(filters.length ? and(...filters) : undefined).orderBy(desc(parcels.createdAt)).limit(100);
    return rows;
  }),

  create: protectedProcedure.input(bookingInput).mutation(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "The parcel database is not available." });
    const account = await getUserByOpenId(ctx.user.openId);
    if (!account) throw new TRPCError({ code: "UNAUTHORIZED" });
    const trackingNumber = await newTrackingNumber(db);
    const created = await db.insert(parcels).values({ ...input, trackingNumber, customerId: account.id, status: "booked" });
    const parcelId = Number((created as unknown as [{ insertId?: number }])[0]?.insertId);
    if (!Number.isInteger(parcelId) || parcelId < 1) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "The booking could not be saved." });
    await db.insert(parcelStatusEvents).values({ parcelId, actorUserId: account.id, status: "booked", note: "Booking created" });
    return { id: parcelId, trackingNumber, status: "booked" as const };
  }),

  track: publicProcedure.input(z.object({ trackingNumber: z.string().trim().toUpperCase().regex(/^CP[A-F0-9]{10}$/) })).query(async ({ input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Tracking is temporarily unavailable." });
    const [parcel] = await db.select({ id: parcels.id, trackingNumber: parcels.trackingNumber, status: parcels.status, createdAt: parcels.createdAt, updatedAt: parcels.updatedAt })
      .from(parcels).where(eq(parcels.trackingNumber, input.trackingNumber)).limit(1);
    if (!parcel) throw new TRPCError({ code: "NOT_FOUND", message: "No parcel was found for that tracking reference." });
    const timeline = await db.select({ status: parcelStatusEvents.status, location: parcelStatusEvents.location, createdAt: parcelStatusEvents.createdAt })
      .from(parcelStatusEvents).where(eq(parcelStatusEvents.parcelId, parcel.id)).orderBy(desc(parcelStatusEvents.createdAt)).limit(50);
    return { trackingNumber: parcel.trackingNumber, status: parcel.status, createdAt: parcel.createdAt, updatedAt: parcel.updatedAt, timeline };
  }),

  updateStatus: protectedProcedure.input(z.object({
    parcelId: z.number().int().positive(), status: statusSchema,
    location: z.string().trim().max(180).optional(), note: z.string().trim().max(500).optional(),
  })).mutation(async ({ ctx, input }) => {
    const account = await requireOperationsRole(ctx.user.openId);
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "The parcel database is not available." });
    return db.transaction(async (tx) => {
      const [parcel] = await tx.select({ id: parcels.id, status: parcels.status }).from(parcels).where(eq(parcels.id, input.parcelId)).limit(1).for("update");
      if (!parcel) throw new TRPCError({ code: "NOT_FOUND", message: "Parcel not found." });
      if (!canTransition(parcel.status, input.status)) throw new TRPCError({ code: "BAD_REQUEST", message: `A parcel cannot move from ${parcel.status.replaceAll("_", " ")} to ${input.status.replaceAll("_", " ")}.` });
      await tx.update(parcels).set({ status: input.status, updatedAt: new Date() }).where(eq(parcels.id, parcel.id));
      await tx.insert(parcelStatusEvents).values({ parcelId: parcel.id, actorUserId: account.id, status: input.status, location: input.location || null, note: input.note || null });
      return { ok: true as const, status: input.status };
    });
  }),

  admin: router({
    users: adminProcedure.query(async () => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "The account database is not available." });
      return db.select({ id: users.id, name: users.name, email: users.email, role: users.role, courierRole: users.courierRole, createdAt: users.createdAt }).from(users).orderBy(desc(users.createdAt)).limit(200);
    }),
    setCourierRole: adminProcedure.input(z.object({ userId: z.number().int().positive(), courierRole: z.enum(["customer", "staff"]) })).mutation(async ({ input, ctx }) => {
      if (input.userId === ctx.user.id && input.courierRole !== "staff") throw new TRPCError({ code: "BAD_REQUEST", message: "You cannot remove your own operations access." });
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "The account database is not available." });
      await db.update(users).set({ courierRole: input.courierRole }).where(eq(users.id, input.userId));
      return { ok: true as const };
    }),
  }),
});
