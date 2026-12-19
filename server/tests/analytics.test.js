import { describe, expect, test } from "@jest/globals";
import mongoose from "mongoose";
import request from "supertest";
import { createApp } from "../src/app.js";
import Dataset from "../src/models/Dataset.js";
import QuerySession from "../src/models/QuerySession.js";
import "./helpers/database.js";

describe("analytics query persistence", () => {
  test("persists agent results and returns the execution trace", async () => {
    const dataset = await Dataset.create({
      name: "Test", collectionName: "ds_test", rowCount: 1, schemaSummary: "amount: number"
    });
    await mongoose.connection.collection("ds_test").insertOne({ amount: 10 });
    const app = createApp({ analyticsRunner: async () => ({
      pipeline: [{ $limit: 500 }],
      attemptCount: 1,
      executionTrace: [{ node: "inspectSchema", status: "completed" }],
      chartConfig: { type: "kpi", xKey: "", yKey: "amount", title: "Total" },
      insightSummary: "The result is 10.",
      resultRows: [{ _id: null, amount: 10 }]
    }) });

    const response = await request(app).post("/api/analytics/query")
      .send({ datasetId: dataset.id, question: "What is the total amount?" });
    expect(response.status).toBe(200);
    expect(response.body.executionTrace).toHaveLength(1);
    const saved = await QuerySession.findOne({ datasetId: dataset.id }).lean();
    expect(saved).toMatchObject({
      question: "What is the total amount?",
      attemptCount: 1,
      insightSummary: "The result is 10."
    });
    expect(saved.generatedPipeline).toEqual([{ $limit: 500 }]);
    expect(saved.resultRows).toEqual([{ _id: null, amount: 10 }]);
  });
});
