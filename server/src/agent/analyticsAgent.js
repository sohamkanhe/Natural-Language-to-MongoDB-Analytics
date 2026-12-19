import { Annotation, END, START, StateGraph } from "@langchain/langgraph";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { z } from "zod";
import mongoose from "mongoose";
import { guardPipeline } from "../utils/pipelineGuard.js";

const ResultSchema = z.object({
  pipelineJsonString: z.string().describe("A JSON array of MongoDB aggregation stages"),
  chartType: z.enum(["bar", "line", "pie", "kpi", "table"]),
  xKey: z.string(),
  yKey: z.string(),
  title: z.string()
});

const State = Annotation.Root({
  dataset: Annotation(),
  question: Annotation(),
  sampleDocuments: Annotation(),
  pipeline: Annotation(),
  generated: Annotation(),
  attemptCount: Annotation({ reducer: (_, next) => next, default: () => 0 }),
  errorMessage: Annotation(),
  resultRows: Annotation(),
  executionTrace: Annotation({ reducer: (_, next) => next, default: () => [] }),
  insightSummary: Annotation(),
  chartConfig: Annotation()
});

function withTrace(state, node, status, detail = "") {
  return [...(state.executionTrace || []), { node, status, detail, attempt: state.attemptCount || 0, at: new Date().toISOString() }];
}

function createModel() {
  if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is required for analytics queries");
  return new ChatGoogleGenerativeAI({
    apiKey: process.env.GEMINI_API_KEY,
    model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
    temperature: 0
  });
}

export function createAnalyticsGraph() {
  const inspectSchema = async (state) => {
    const sampleDocuments = await mongoose.connection.collection(state.dataset.collectionName).find({}).limit(3).toArray();
    return {
      sampleDocuments,
      executionTrace: withTrace(state, "inspectSchema", "completed", `${sampleDocuments.length} sample documents inspected`)
    };
  };

  const generatePipeline = async (state) => {
    const model = createModel().withStructuredOutput(ResultSchema);
    const previousError = state.errorMessage ? `\nThe prior pipeline failed: ${state.errorMessage}. Correct it.` : "";
    const response = await model.invoke([
      ["system", "Generate a read-only MongoDB aggregation for the user question. Use only fields present in the schema. Return a valid pipeline JSON string. Never use write, JavaScript, or evaluation operators."],
      ["human", `Dataset schema:\n${state.dataset.schemaSummary}\nSample documents:\n${JSON.stringify(state.sampleDocuments)}\nQuestion: ${state.question}${previousError}`]
    ]);
    return {
      generated: response,
      errorMessage: "",
      executionTrace: withTrace(state, "generatePipeline", "completed", `Pipeline generated for attempt ${(state.attemptCount || 0) + 1}`)
    };
  };

  const validateAndExecute = async (state) => {
    const attemptCount = (state.attemptCount || 0) + 1;
    try {
      const parsed = JSON.parse(state.generated.pipelineJsonString);
      const pipeline = guardPipeline(parsed);
      const resultRows = await mongoose.connection.collection(state.dataset.collectionName)
        .aggregate(pipeline, { maxTimeMS: 10000, allowDiskUse: false }).toArray();
      return {
        pipeline,
        attemptCount,
        resultRows,
        chartConfig: {
          type: state.generated.chartType,
          xKey: state.generated.xKey,
          yKey: state.generated.yKey,
          title: state.generated.title
        },
        errorMessage: "",
        executionTrace: withTrace({ ...state, attemptCount }, "validateAndExecute", "completed", `${resultRows.length} rows returned`)
      };
    } catch (error) {
      return {
        pipeline: null,
        attemptCount,
        resultRows: [],
        errorMessage: error.message,
        executionTrace: withTrace({ ...state, attemptCount }, "validateAndExecute", "error", error.message)
      };
    }
  };

  const synthesizeInsight = async (state) => {
    if (state.errorMessage) throw new Error(`Analytics query failed after ${state.attemptCount} attempts: ${state.errorMessage}`);
    const model = createModel();
    const response = await model.invoke([
      ["system", "Write a concise, plain-English analytical insight grounded only in the supplied results. Do not invent values."],
      ["human", `Question: ${state.question}\nResults: ${JSON.stringify((state.resultRows || []).slice(0, 100))}`]
    ]);
    return {
      insightSummary: typeof response.content === "string" ? response.content : JSON.stringify(response.content),
      executionTrace: withTrace(state, "synthesizeInsight", "completed")
    };
  };

  return new StateGraph(State)
    .addNode("inspectSchema", inspectSchema)
    .addNode("generatePipeline", generatePipeline)
    .addNode("validateAndExecute", validateAndExecute)
    .addNode("synthesizeInsight", synthesizeInsight)
    .addEdge(START, "inspectSchema")
    .addEdge("inspectSchema", "generatePipeline")
    .addEdge("generatePipeline", "validateAndExecute")
    .addConditionalEdges("validateAndExecute", (state) => {
      if (state.errorMessage && state.attemptCount < 3) return "generatePipeline";
      return "synthesizeInsight";
    })
    .addEdge("synthesizeInsight", END)
    .compile();
}

export async function runAnalytics({ dataset, question }) {
  const graph = createAnalyticsGraph();
  return graph.invoke({
    dataset,
    question,
    sampleDocuments: [],
    pipeline: [],
    generated: null,
    attemptCount: 0,
    errorMessage: "",
    resultRows: [],
    executionTrace: [],
    insightSummary: "",
    chartConfig: {}
  });
}
