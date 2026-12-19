import express from "express";
import cors from "cors";
import datasetsRouter from "./routes/datasets.js";
import { createAnalyticsRouter } from "./routes/analytics.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

export function createApp({ analyticsRunner } = {}) {
  const app = express();
  app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(",") || true }));
  app.use(express.json({ limit: "1mb" }));
  app.get("/api/health", (req, res) => res.json({ status: "ok" }));
  app.use("/api/datasets", datasetsRouter);
  app.use("/api/analytics", createAnalyticsRouter(analyticsRunner));
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

export default createApp();
