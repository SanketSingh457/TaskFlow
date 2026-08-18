import { describe, expect, it } from "vitest";
import { calculateSmartScore } from "../src/utils/taskRanking.js";

const now = new Date("2026-08-17T12:00:00.000Z");

describe("calculateSmartScore", () => {
  it("always sinks completed tasks", () => {
    expect(
      calculateSmartScore(
        {
          completed: true,
          priority: "urgent",
          scheduledAt: "2026-08-17T10:00:00.000Z",
          deadline: "2026-08-17T11:00:00.000Z",
        },
        now
      )
    ).toBe(-10_000);
  });

  it("ranks overdue work above an otherwise equal future task", () => {
    const base = {
      completed: false,
      priority: "medium" as const,
      scheduledAt: now,
    };
    const overdue = calculateSmartScore(
      { ...base, deadline: "2026-08-17T10:00:00.000Z" },
      now
    );
    const future = calculateSmartScore(
      { ...base, deadline: "2026-08-20T12:00:00.000Z" },
      now
    );
    expect(overdue).toBeGreaterThan(future);
  });

  it("uses priority as a major, predictable signal", () => {
    const base = {
      completed: false,
      scheduledAt: "2026-08-18T12:00:00.000Z",
      deadline: "2026-08-20T12:00:00.000Z",
    };
    expect(
      calculateSmartScore({ ...base, priority: "urgent" }, now)
    ).toBeGreaterThan(calculateSmartScore({ ...base, priority: "low" }, now));
  });
});
