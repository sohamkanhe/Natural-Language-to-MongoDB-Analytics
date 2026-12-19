import mongoose from "mongoose";

const querySessionSchema = new mongoose.Schema({
  datasetId: { type: mongoose.Schema.Types.ObjectId, ref: "Dataset", required: true, index: true },
  question: { type: String, required: true, trim: true, maxlength: 1000 },
  generatedPipeline: { type: mongoose.Schema.Types.Mixed, required: true },
  attemptCount: { type: Number, required: true, min: 1 },
  executionTrace: { type: [mongoose.Schema.Types.Mixed], default: [] },
  chartConfig: { type: mongoose.Schema.Types.Mixed, default: {} },
  insightSummary: { type: String, default: "" },
  resultRows: { type: [mongoose.Schema.Types.Mixed], default: [] },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("QuerySession", querySessionSchema);
