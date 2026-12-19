import { describe, expect, test } from "@jest/globals";
import { guardPipeline } from "../src/utils/pipelineGuard.js";

describe("guardPipeline", () => {
  test("appends a bounded limit when missing", () => {
    expect(guardPipeline([{ $match: { status: "paid" } }])).toEqual([
      { $match: { status: "paid" } }, { $limit: 500 }
    ]);
  });

  test("blocks unsafe operators recursively inside facet pipelines", () => {
    expect(() => guardPipeline([{ $facet: { results: [{ $group: { _id: null } }, { $merge: "users" }] } }]))
      .toThrow(/Blocked aggregation operator/);
    expect(() => guardPipeline([{ $match: { $expr: { $function: { body: "return true" } } } }]))
      .toThrow(/Blocked aggregation operator/);
  });

  test("rejects non-whitelisted stages", () => {
    expect(() => guardPipeline([{ $lookup: { from: "users" } }])).toThrow(/Unsupported aggregation stage/);
  });
});
