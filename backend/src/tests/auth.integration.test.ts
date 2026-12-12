import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { app } from "../app";
import { User } from "../models/User";

describe("authentication API", () => {
  let mongo: MongoMemoryServer;

  beforeAll(async () => {
    process.env.JWT_SECRET = "test-secret-that-is-long-enough";
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo?.stop();
  });

  beforeEach(async () => {
    await User.deleteMany({});
  });

  it("registers a user and never exposes the password", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "Test User",
      email: "test@example.com",
      password: "Password1",
      confirmPassword: "Password1"
    });
    expect(response.status).toBe(201);
    expect(response.body.data.token).toBeTruthy();
    expect(response.body.data.user.role).toBe("USER");
    expect(response.body.data.user.password).toBeUndefined();
  });

  it("rejects duplicate email", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Test User", email: "test@example.com", password: "Password1", confirmPassword: "Password1"
    });
    const response = await request(app).post("/api/auth/register").send({
      name: "Test User", email: "test@example.com", password: "Password1", confirmPassword: "Password1"
    });
    expect(response.status).toBe(409);
  });

  it("logs in and rejects invalid credentials", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Test User", email: "test@example.com", password: "Password1", confirmPassword: "Password1"
    });
    const valid = await request(app).post("/api/auth/login").send({ email: "test@example.com", password: "Password1" });
    expect(valid.status).toBe(200);
    const invalid = await request(app).post("/api/auth/login").send({ email: "test@example.com", password: "wrongpass" });
    expect(invalid.status).toBe(401);
  });
});
