import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { app } from "../app";
import { Event } from "../models/Event";
import { User } from "../models/User";
import { Booking } from "../models/Booking";

describe("booking API", () => {
  let mongo: MongoMemoryServer;
  let userToken: string;
  let eventId: string;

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
    await Promise.all([User.deleteMany({}), Event.deleteMany({}), Booking.deleteMany({})]);
    const registration = await request(app).post("/api/auth/register").send({
      name: "Test User", email: "test@example.com", password: "Password1", confirmPassword: "Password1"
    });
    userToken = registration.body.data.token;
    const event = await Event.create({
      title: "Test Concert", description: "Live concert", eventCode: "TEST-CONCERT",
      category: "Music", venue: "Arena", city: "Hyderabad",
      eventDate: new Date(Date.now() + 86400000), startTime: "18:00", endTime: "21:00",
      ticketPrice: 500, totalSeats: 3, availableSeats: 3
    });
    eventId = event.id;
  });

  it("calculates price and decrements seats", async () => {
    const response = await request(app).post("/api/bookings")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ eventId, numberOfTickets: 2 });
    expect(response.status).toBe(201);
    expect(response.body.data.totalPrice).toBe(1000);
    const event = await Event.findById(eventId);
    expect(event?.availableSeats).toBe(1);
  });

  it("rejects insufficient seats", async () => {
    const response = await request(app).post("/api/bookings")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ eventId, numberOfTickets: 4 });
    expect(response.status).toBe(409);
  });

  it("does not oversell when concurrent bookings compete for the same seats", async () => {
    const responses = await Promise.all([
      request(app).post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ eventId, numberOfTickets: 2 }),
      request(app).post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ eventId, numberOfTickets: 2 })
    ]);

    expect(responses.filter((response) => response.status === 201)).toHaveLength(1);
    expect(responses.filter((response) => response.status === 409)).toHaveLength(1);
    const event = await Event.findById(eventId);
    expect(event?.availableSeats).toBeGreaterThanOrEqual(0);
    expect(event?.availableSeats).toBe(1);
  });

  it("cancels once and restores seats exactly once", async () => {
    const booking = await request(app).post("/api/bookings")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ eventId, numberOfTickets: 2 });
    const bookingId = booking.body.data._id;
    const cancelled = await request(app).patch(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);
    expect(cancelled.status).toBe(200);
    const duplicate = await request(app).patch(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);
    expect(duplicate.status).toBe(409);
    const event = await Event.findById(eventId);
    expect(event?.availableSeats).toBe(3);
  });

  it("enforces booking ownership", async () => {
    const booking = await request(app).post("/api/bookings")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ eventId, numberOfTickets: 1 });
    const second = await request(app).post("/api/auth/register").send({
      name: "Second User", email: "second@example.com", password: "Password1", confirmPassword: "Password1"
    });
    const response = await request(app).get(`/api/bookings/${booking.body.data._id}`)
      .set("Authorization", `Bearer ${second.body.data.token}`);
    expect(response.status).toBe(404);
  });

  it("restricts the admin overview and returns persisted dashboard data", async () => {
    const admin = await User.create({
      name: "Admin User", email: "admin@example.com", password: "Password1", role: "ADMIN"
    });
    const adminLogin = await request(app).post("/api/auth/login").send({
      email: admin.email, password: "Password1"
    });
    await request(app).post("/api/bookings")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ eventId, numberOfTickets: 1 });

    const forbidden = await request(app).get("/api/admin/overview")
      .set("Authorization", `Bearer ${userToken}`);
    expect(forbidden.status).toBe(403);

    const overview = await request(app).get("/api/admin/overview")
      .set("Authorization", `Bearer ${adminLogin.body.data.token}`);
    expect(overview.status).toBe(200);
    expect(overview.body.data).toMatchObject({
      totalEvents: 1,
      availableEvents: 1,
      totalBookings: 1
    });
    expect(overview.body.data.recentBookings[0]).toMatchObject({
      eventTitleSnapshot: "Test Concert",
      numberOfTickets: 1,
      user: { name: "Test User", email: "test@example.com" }
    });
    const adminEvents = await request(app).get("/api/admin/events")
      .set("Authorization", `Bearer ${adminLogin.body.data.token}`);
    expect(adminEvents.body.data.items).toHaveLength(1);
  });
});
