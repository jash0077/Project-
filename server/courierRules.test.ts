import { describe, expect, it } from "vitest";
import { canTransition } from "./courierRouter";

describe("parcel status transitions", () => {
  it("allows forward progress through pickup and delivery", () => {
    expect(canTransition("booked", "pickup_scheduled")).toBe(true);
    expect(canTransition("picked_up", "in_transit")).toBe(true);
    expect(canTransition("in_transit", "out_for_delivery")).toBe(true);
    expect(canTransition("out_for_delivery", "delivered")).toBe(true);
  });

  it("rejects terminal-state changes and skipped transitions", () => {
    expect(canTransition("delivered", "in_transit")).toBe(false);
    expect(canTransition("cancelled", "booked")).toBe(false);
    expect(canTransition("booked", "delivered")).toBe(false);
  });

  it("permits a failed delivery to be retried", () => {
    expect(canTransition("delivery_failed", "out_for_delivery")).toBe(true);
    expect(canTransition("delivery_failed", "cancelled")).toBe(true);
  });
});
