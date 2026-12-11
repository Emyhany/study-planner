
const request = require("supertest");
const app = require("../app");

describe("Health Check API", () => {

  test("GET /api/health should return 200", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("success");
    expect(response.body.message).toBe(
      "Study Planner API is working!"
    );
  });

  test("GET / should confirm that backend is running", async () => {
    const response = await request(app).get("/");

    expect(response.status).toBe(200);
    expect(response.text).toBe(
      "Study Planner Backend is Running!"
    );
  });

});
