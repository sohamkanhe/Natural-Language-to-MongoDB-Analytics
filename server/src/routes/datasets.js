import { Router } from "express";
import multer from "multer";
import mongoose from "mongoose";
import { parse as parseCsv } from "csv-parse/sync";
import { z } from "zod";
import Dataset from "../models/Dataset.js";
import { coerceRecords, summarizeSchema } from "../utils/coerceData.js";
import { validateBody } from "../middleware/validate.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 }
});
const datasetNameSchema = z.object({ name: z.string().trim().min(1).max(120).optional() }).strict();
const safeName = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 35) || "dataset";

router.get("/", async (req, res) => {
  const datasets = await Dataset.find().sort({ createdAt: -1 }).lean();
  res.json({ datasets });
});

router.post("/upload", upload.single("file"), validateBody(datasetNameSchema), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "A JSON or CSV file is required" });
  const extension = req.file.originalname.toLowerCase().split(".").pop();
  if (!["json", "csv"].includes(extension)) return res.status(415).json({ error: "Only .json and .csv files are supported" });

  let parsed;
  try {
    parsed = extension === "json"
      ? JSON.parse(req.file.buffer.toString("utf8"))
      : parseCsv(req.file.buffer.toString("utf8"), { columns: true, skip_empty_lines: true, bom: true, trim: true });
  } catch {
    return res.status(400).json({ error: `Invalid ${extension.toUpperCase()} file` });
  }
  if (!Array.isArray(parsed) || parsed.length === 0 || parsed.length > 10000 ||
      parsed.some((row) => !row || typeof row !== "object" || Array.isArray(row))) {
    return res.status(400).json({ error: "File must contain between 1 and 10000 object records" });
  }
  const records = coerceRecords(parsed);
  if (records.some((record) => Object.keys(record).length === 0)) {
    return res.status(400).json({ error: "Every record must have at least one field" });
  }

  const name = req.body.name || req.file.originalname.replace(/\.[^.]+$/, "");
  const collectionName = `ds_${safeName(name)}_${new mongoose.Types.ObjectId().toString().slice(-8)}`;
  const collection = mongoose.connection.collection(collectionName);
  try {
    await collection.insertMany(records);
    const dataset = await Dataset.create({
      name,
      collectionName,
      rowCount: records.length,
      schemaSummary: summarizeSchema(records)
    });
    res.status(201).json({ dataset });
  } catch (error) {
    await collection.drop().catch(() => {});
    throw error;
  }
});

router.delete("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: "Invalid dataset id" });
  const dataset = await Dataset.findById(req.params.id);
  if (!dataset) return res.status(404).json({ error: "Dataset not found" });
  await mongoose.connection.dropCollection(dataset.collectionName).catch((error) => {
    if (error.codeName !== "NamespaceNotFound") throw error;
  });
  await dataset.deleteOne();
  res.json({ deleted: true });
});

export default router;
