import Dataset from "../models/Dataset.js";
import mongoose from "mongoose";
import { summarizeSchema } from "./coerceData.js";

const regions = ["North America", "Europe", "Asia Pacific", "Latin America"];
const plans = ["Starter", "Growth", "Enterprise"];
const categories = ["Software", "Accessories", "Services", "Hardware"];
const statuses = ["paid", "paid", "paid", "refunded", "pending"];

export async function seedSampleData() {
  if (await Dataset.exists({})) return;

  const collectionName = "ds_sample_orders";
  const collection = mongoose.connection.collection(collectionName);
  const records = Array.from({ length: 200 }, (_, index) => ({
    orderId: `ORD-${String(index + 1).padStart(4, "0")}`,
    customerRegion: regions[index % regions.length],
    planTier: plans[(index * 7) % plans.length],
    category: categories[(index * 3) % categories.length],
    amount: Math.round((24.99 + ((index * 37) % 1475) / 10) * 100) / 100,
    status: statuses[index % statuses.length],
    createdAt: new Date(Date.UTC(2025, 0, 1 + (index % 180)))
  }));
  await collection.insertMany(records);
  await Dataset.create({
    name: "SaaS & E-Commerce Orders",
    collectionName,
    rowCount: records.length,
    schemaSummary: summarizeSchema(records)
  });
}
