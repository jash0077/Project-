import { relations } from "drizzle-orm";
import {
  int, mysqlEnum, mysqlTable, text, timestamp, varchar, index,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  teamRole: varchar("teamRole", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  courierRole: mysqlEnum("courierRole", ["customer", "staff"]).default("customer").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const parcelStatusValues = [
  "booked", "pickup_scheduled", "picked_up", "in_transit", "out_for_delivery", "delivered", "delivery_failed", "cancelled",
] as const;
export type ParcelStatus = (typeof parcelStatusValues)[number];

export const parcels = mysqlTable("parcels", {
  id: int("id").autoincrement().primaryKey(),
  trackingNumber: varchar("trackingNumber", { length: 20 }).notNull().unique(),
  customerId: int("customerId").notNull().references(() => users.id),
  senderName: varchar("senderName", { length: 160 }).notNull(),
  senderPhone: varchar("senderPhone", { length: 32 }).notNull(),
  senderAddress: text("senderAddress").notNull(),
  recipientName: varchar("recipientName", { length: 160 }).notNull(),
  recipientPhone: varchar("recipientPhone", { length: 32 }).notNull(),
  recipientAddress: text("recipientAddress").notNull(),
  parcelDescription: varchar("parcelDescription", { length: 240 }).notNull(),
  weightGrams: int("weightGrams").notNull(),
  serviceLevel: mysqlEnum("serviceLevel", ["standard", "express"]).default("standard").notNull(),
  status: mysqlEnum("status", parcelStatusValues).default("booked").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  customerIdx: index("parcels_customer_idx").on(table.customerId),
  statusIdx: index("parcels_status_idx").on(table.status),
  createdIdx: index("parcels_created_idx").on(table.createdAt),
}));

export const parcelStatusEvents = mysqlTable("parcelStatusEvents", {
  id: int("id").autoincrement().primaryKey(),
  parcelId: int("parcelId").notNull().references(() => parcels.id),
  actorUserId: int("actorUserId").notNull().references(() => users.id),
  status: mysqlEnum("status", parcelStatusValues).notNull(),
  location: varchar("location", { length: 180 }),
  note: varchar("note", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  parcelTimelineIdx: index("parcel_events_timeline_idx").on(table.parcelId, table.createdAt),
}));

export const usersRelations = relations(users, ({ many }) => ({
  parcels: many(parcels), statusEvents: many(parcelStatusEvents),
}));
export const parcelsRelations = relations(parcels, ({ one, many }) => ({
  customer: one(users, { fields: [parcels.customerId], references: [users.id] }),
  statusEvents: many(parcelStatusEvents),
}));
export const parcelStatusEventsRelations = relations(parcelStatusEvents, ({ one }) => ({
  parcel: one(parcels, { fields: [parcelStatusEvents.parcelId], references: [parcels.id] }),
  actor: one(users, { fields: [parcelStatusEvents.actorUserId], references: [users.id] }),
}));
