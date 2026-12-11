
const request = require("supertest");

jest.mock("../config/db", () => ({
  query: jest.fn()
}));

const app = require("../app");
const db = require("../config/db");
const bcrypt = require("bcrypt");

describe("Authentication API Tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("Register should reject missing name", async () => {
    const response = await request(app)
      .post("/api/v1/auth/register")
      .send({
        email: "test@example.com",
        password: "Password123"
      });

    expect(response.status).toBe(400);
  });

  test("Register should reject invalid email", async () => {
    const response = await request(app)
      .post("/api/v1/auth/register")
      .send({
        name: "Test User",
        email: "invalid-email",
        password: "Password123"
      });

    expect(response.status).toBe(400);
  });

  test("Register should reject short password", async () => {
    const response = await request(app)
      .post("/api/v1/auth/register")
      .send({
        name: "Test User",
        email: "test@example.com",
        password: "123"
      });

    expect(response.status).toBe(400);
  });

  test("Register should reject existing email", async () => {
    db.query.mockResolvedValueOnce([[{ id: 1 }]]);

    const response = await request(app)
      .post("/api/v1/auth/register")
      .send({
        name: "Test User",
        email: "existing@example.com",
        password: "Password123"
      });

    expect(response.status).toBe(409);
  });

  test("Register should create a new account", async () => {
    db.query
      .mockResolvedValueOnce([[]])
      .mockResolvedValueOnce([{ insertId: 10 }]);

    const response = await request(app)
      .post("/api/v1/auth/register")
      .send({
        name: "Test User",
        email: "new@example.com",
        password: "Password123"
      });

    expect(response.status).toBe(201);
    expect(response.body.status).toBe("success");
    expect(response.body.data.id).toBe(10);
  });

  test("Login should reject invalid email", async () => {
    const response = await request(app)
      .post("/api/v1/auth/login")
      .send({
        email: "wrong-email",
        password: "Password123"
      });

    expect(response.status).toBe(400);
  });

  test("Login should reject missing password", async () => {
    const response = await request(app)
      .post("/api/v1/auth/login")
      .send({
        email: "test@example.com"
      });

    expect(response.status).toBe(400);
  });

  test("Login should reject unknown user", async () => {
    db.query.mockResolvedValueOnce([[]]);

    const response = await request(app)
      .post("/api/v1/auth/login")
      .send({
        email: "unknown@example.com",
        password: "Password123"
      });

    expect(response.status).toBe(401);
  });

  test("Login should reject incorrect password", async () => {
    const hashedPassword = await bcrypt.hash("Correct123", 12);

    db.query.mockResolvedValueOnce([[
      {
        id: 1,
        name: "Test User",
        email: "test@example.com",
        password: hashedPassword,
        role: "student"
      }
    ]]);

    const response = await request(app)
      .post("/api/v1/auth/login")
      .send({
        email: "test@example.com",
        password: "Wrong123"
      });

    expect(response.status).toBe(401);
  });

  test("Login should return JWT for correct credentials", async () => {
    const hashedPassword = await bcrypt.hash("Password123", 12);

    db.query.mockResolvedValueOnce([[
      {
        id: 1,
        name: "Test User",
        email: "test@example.com",
        password: hashedPassword,
        role: "student"
      }
    ]]);

    const response = await request(app)
      .post("/api/v1/auth/login")
      .send({
        email: "test@example.com",
        password: "Password123"
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("success");
    expect(response.body.token).toBeDefined();
    expect(response.body.data.role).toBe("student");
  });
    test("Protected route should reject requests without token", async () => {
    const response = await request(app).get("/api/v1/protected");

    expect(response.status).toBe(401);
  });

  test("Protected route should reject invalid token", async () => {
    const response = await request(app)
      .get("/api/v1/protected")
      .set("Authorization", "Bearer invalid-token");

    expect(response.status).toBe(401);
  });

  test("Courses route should reject requests without token", async () => {
    const response = await request(app).get("/api/v1/courses");

    expect(response.status).toBe(401);
  });
});
