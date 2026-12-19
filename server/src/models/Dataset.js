import mongoose from "mongoose";

const datasetSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  collectionName: { type: String, required: true, unique: true },
  rowCount: { type: Number, required: true, min: 0 },
  schemaSummary: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Dataset", datasetSchema);
