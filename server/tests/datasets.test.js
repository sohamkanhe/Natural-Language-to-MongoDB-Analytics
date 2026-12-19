import { describe, expect, test } from "@jest/globals";
import mongoose from "mongoose";
import request from "supertest";
import app from "../src/app.js";
import "./helpers/database.js";

describe("dataset upload", () => {
  test("rejects unsupported extensions and malformed JSON", async () => {
    const unsupported = await request(app).post("/api/datasets/upload")
      .attach("file", Buffer.from("data"), "records.txt");
    expect(unsupported.status).toBe(415);

    const malformed = await request(app).post("/api/datasets/upload")
      .attach("file", Buffer.from("{"), "records.json");
    expect(malformed.status).toBe(400);
  });

  test("stores JSON records and coerces numeric and ISO date strings", async () => {
    const response = await request(app).post("/api/datasets/upload")
      .attach("file", Buffer.from(JSON.stringify([{ amount: "12.5", createdAt: "2025-01-02T00:00:00Z" }])), "orders.json");
    expect(response.status).toBe(201);
    const dataset = response.body.dataset;
    const saved = await mongoose.connection.collection(dataset.collectionName).findOne({});
    expect(saved.amount).toBe(12.5);
    expect(saved.createdAt).toBeInstanceOf(Date);
  });
});
