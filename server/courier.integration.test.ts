import { beforeAll, describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import { getDb } from "./db";
import { getUserByOpenId } from "./db";
import { users } from "../drizzle/schema";
import type { TrpcContext } from "./_core/context";

const enabled = process.env.MANUS_WEBDEV_TEST_ACTIVE === "1";
const suite = enabled ? describe : describe.skip;
const req = {} as TrpcContext["req"];
const res = {} as TrpcContext["res"];

suite("courier booking and tracking integration", () => {
  let customer: NonNullable<Awaited<ReturnType<typeof getUserByOpenId>>>;
  let staff: NonNullable<Awaited<ReturnType<typeof getUserByOpenId>>>;

  beforeAll(async () => {
    const db = await getDb();
    if (!db) throw new Error("Isolated database is required for this integration test.");
    await db.insert(users).values([
      { openId: "integration-customer", name: "Integration Customer", email: "customer@example.test" },
      { openId: "integration-staff", name: "Integration Staff", email: "staff@example.test", courierRole: "staff" },
    ]);
    customer = (await getUserByOpenId("integration-customer"))!;
    staff = (await getUserByOpenId("integration-staff"))!;
  });

  it("creates a persisted booking, returns a unique reference, and tracks without exposing addresses", async () => {
    const caller = appRouter.createCaller({ req, res, user: customer });
    const booking = await caller.courier.create({
      senderName: "Sender Example", senderPhone: "+1 555 0100", senderAddress: "10 Sender Road, Test City",
      recipientName: "Recipient Example", recipientPhone: "+1 555 0101", recipientAddress: "20 Recipient Road, Test City",
      parcelDescription: "Books", weightGrams: 1200, serviceLevel: "standard",
    });
    expect(booking.trackingNumber).toMatch(/^CP[A-F0-9]{10}$/);
    const trackCaller = appRouter.createCaller({ req, res, user: null });
    const tracked = await trackCaller.courier.track({ trackingNumber: booking.trackingNumber });
    expect(tracked.status).toBe("booked");
    expect(tracked.timeline).toHaveLength(1);
    expect(tracked).not.toHaveProperty("recipientAddress");
  });

  it("lets assigned staff advance a booking and rejects a skipped delivery transition", async () => {
    const customerCaller = appRouter.createCaller({ req, res, user: customer });
    const booking = await customerCaller.courier.create({
      senderName: "Sender Two", senderPhone: "+1 555 0102", senderAddress: "12 Sender Road, Test City",
      recipientName: "Recipient Two", recipientPhone: "+1 555 0103", recipientAddress: "22 Recipient Road, Test City",
      parcelDescription: "Clothing", weightGrams: 850, serviceLevel: "express",
    });
    const staffCaller = appRouter.createCaller({ req, res, user: staff });
    const record = (await staffCaller.courier.list({ query: booking.trackingNumber }))[0];
    expect(record).toBeDefined();
    await expect(staffCaller.courier.updateStatus({ parcelId: booking.id, status: "delivered" })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await staffCaller.courier.updateStatus({ parcelId: booking.id, status: "pickup_scheduled", location: "Test depot" });
    const tracked = await appRouter.createCaller({ req, res, user: null }).courier.track({ trackingNumber: booking.trackingNumber });
    expect(tracked.status).toBe("pickup_scheduled");
    expect(tracked.timeline).toHaveLength(2);
  });

  it("does not let a customer update parcel status", async () => {
    const caller = appRouter.createCaller({ req, res, user: customer });
    const booking = await caller.courier.create({
      senderName: "Sender Three", senderPhone: "+1 555 0104", senderAddress: "14 Sender Road, Test City",
      recipientName: "Recipient Three", recipientPhone: "+1 555 0105", recipientAddress: "24 Recipient Road, Test City",
      parcelDescription: "Documents", weightGrams: 300, serviceLevel: "standard",
    });
    await expect(caller.courier.updateStatus({ parcelId: booking.id, status: "pickup_scheduled" })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});
