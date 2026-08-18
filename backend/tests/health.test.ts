import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app.js";

describe("GET /api/health", () => {
  it("returns a public health response", async () => {
    const response = await request(app).get("/api/health");
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.status).toBe("ok");
  });

  it("returns a structured 404 response", async () => {
    const response = await request(app).get("/api/missing");
    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ success: false });
  });

  it("reports not ready while the database is disconnected", async () => {
    const response = await request(app).get("/api/ready");
    expect(response.status).toBe(503);
    expect(response.body).toMatchObject({
      success: false,
      data: { status: "not-ready", database: "disconnected" },
    });
  });
});
