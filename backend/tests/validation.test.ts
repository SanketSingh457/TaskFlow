import { describe, expect, it } from "vitest";
import { registerSchema } from "../src/validators/authSchemas.js";
import { createTaskSchema } from "../src/validators/taskSchemas.js";

describe("request validation", () => {
  it("normalizes valid registration emails", () => {
    const result = registerSchema.parse({
      body: {
        name: "Ada Lovelace",
        email: "  ADA@EXAMPLE.COM ",
        password: "StrongPass9",
      },
    });
    expect(result.body.email).toBe("ada@example.com");
  });

  it("rejects weak passwords", () => {
    expect(() =>
      registerSchema.parse({
        body: { name: "Ada", email: "ada@example.com", password: "weak" },
      })
    ).toThrow();
  });

  it("rejects deadlines earlier than scheduled time", () => {
    const result = createTaskSchema.safeParse({
      body: {
        title: "Impossible task",
        scheduledAt: "2026-08-18T12:00:00.000Z",
        deadline: "2026-08-18T11:00:00.000Z",
      },
    });
    expect(result.success).toBe(false);
  });
});
