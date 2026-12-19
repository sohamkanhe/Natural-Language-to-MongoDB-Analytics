const ALLOWED_STAGES = new Set([
  "$match", "$group", "$project", "$sort", "$limit", "$unwind", "$addFields",
  "$set", "$count", "$facet", "$bucket"
]);
const BLOCKED_OPERATORS = new Set(["$out", "$merge", "$where", "$function", "$accumulator"]);

function findBlockedOperator(value, path = "$") {
  if (Array.isArray(value)) {
    for (let index = 0; index < value.length; index += 1) {
      const found = findBlockedOperator(value[index], `${path}[${index}]`);
      if (found) return found;
    }
  } else if (value && typeof value === "object") {
    for (const [key, nested] of Object.entries(value)) {
      if (BLOCKED_OPERATORS.has(key)) return `${path}.${key}`;
      const found = findBlockedOperator(nested, `${path}.${key}`);
      if (found) return found;
    }
  }
  return null;
}

export function guardPipeline(input) {
  if (!Array.isArray(input)) throw new Error("Aggregation pipeline must be an array");

  const blockedPath = findBlockedOperator(input);
  if (blockedPath) throw new Error(`Blocked aggregation operator at ${blockedPath}`);

  for (const [index, stage] of input.entries()) {
    if (!stage || typeof stage !== "object" || Array.isArray(stage)) {
      throw new Error(`Pipeline stage ${index} must be an object`);
    }
    const keys = Object.keys(stage);
    if (keys.length !== 1 || !ALLOWED_STAGES.has(keys[0])) {
      throw new Error(`Unsupported aggregation stage at index ${index}`);
    }
    if (keys[0] === "$limit" && (!Number.isInteger(stage.$limit) || stage.$limit < 1)) {
      throw new Error("$limit must be a positive integer");
    }
  }

  return input.some((stage) => Object.hasOwn(stage, "$limit"))
    ? input
    : [...input, { $limit: 500 }];
}
