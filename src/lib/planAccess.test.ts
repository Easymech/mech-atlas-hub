import { describe, expect, test } from "bun:test";
import { effectivePlan } from "./planAccess";

const now = new Date("2026-10-20T00:00:00Z");

describe("effectivePlan", () => {
  test("active paid plan within period keeps access", () => {
    expect(effectivePlan({ plan: "pro", status: "active", current_period_end: "2026-11-20T00:00:00Z" }, now)).toBe("pro");
  });
  test("subscription past its period end falls back to free", () => {
    expect(effectivePlan({ plan: "elite", status: "active", current_period_end: "2026-10-19T00:00:00Z" }, now)).toBe("free");
  });
  test("failed payment (past_due) blocks premium", () => {
    expect(effectivePlan({ plan: "pro", status: "past_due", current_period_end: "2026-11-20T00:00:00Z" }, now)).toBe("free");
  });
  test("canceled subscription blocks premium", () => {
    expect(effectivePlan({ plan: "pro", status: "canceled", current_period_end: "2026-11-20T00:00:00Z" }, now)).toBe("free");
  });
  test("no subscription is free", () => {
    expect(effectivePlan(null, now)).toBe("free");
  });
});
