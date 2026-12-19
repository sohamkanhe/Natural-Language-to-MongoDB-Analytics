import { Router } from "express";
import { z } from "zod";
import mongoose from "mongoose";
import Dataset from "../models/Dataset.js";
import QuerySession from "../models/QuerySession.js";
import { validateBody } from "../middleware/validate.js";
import { runAnalytics } from "../agent/analyticsAgent.js";

const querySchema = z.object({
  datasetId: z.string().min(1),
  question: z.string().trim().min(3).max(1000)
}).strict();

export function createAnalyticsRouter(analyticsRunner = runAnalytics) {
  const router = Router();

  router.post("/query", validateBody(querySchema), async (req, res, next) => {
    try {
      const { datasetId, question } = req.body;
      if (!mongoose.isValidObjectId(datasetId)) return res.status(400).json({ error: "Invalid datasetId" });
      const dataset = await Dataset.findById(datasetId).lean();
      if (!dataset) return res.status(404).json({ error: "Dataset not found" });

      const result = await analyticsRunner({ dataset, question });
      const session = await QuerySession.create({
        datasetId,
        question,
        generatedPipeline: result.pipeline,
        attemptCount: result.attemptCount,
        executionTrace: result.executionTrace,
        chartConfig: result.chartConfig,
        insightSummary: result.insightSummary,
        resultRows: result.resultRows
      });
      res.json({
        sessionId: session.id,
        datasetId,
        question,
        generatedPipeline: result.pipeline,
        attemptCount: result.attemptCount,
        executionTrace: result.executionTrace,
        chartConfig: result.chartConfig,
        insightSummary: result.insightSummary,
        resultRows: result.resultRows
      });
    } catch (err) {
      next(err);
    }
  });

  router.get("/history/:datasetId", async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.datasetId)) return res.status(400).json({ error: "Invalid datasetId" });
    const history = await QuerySession.find({ datasetId: req.params.datasetId })
      .sort({ createdAt: -1 }).limit(50).lean();
    res.json({ history });
  });

  return router;
}

export default createAnalyticsRouter();
