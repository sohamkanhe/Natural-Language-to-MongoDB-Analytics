export function coerceValue(value) {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  if (trimmed === "") return value;
  if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(trimmed)) {
    const number = Number(trimmed);
    if (Number.isFinite(number)) return number;
  }
  if (/^\d{4}-\d{2}-\d{2}(?:[Tt ][\d:.+-]+Z?)?$/.test(trimmed)) {
    const date = new Date(trimmed);
    if (!Number.isNaN(date.getTime())) return date;
  }
  return value;
}

export function coerceRecords(records) {
  return records.map((record) => Object.fromEntries(
    Object.entries(record).map(([key, value]) => [key, coerceValue(value)])
  ));
}

export function summarizeSchema(records) {
  const fields = new Map();
  for (const record of records.slice(0, 100)) {
    for (const [key, value] of Object.entries(record)) {
      const type = value instanceof Date ? "date" : value === null ? "null" : Array.isArray(value) ? "array" : typeof value;
      if (!fields.has(key)) fields.set(key, new Set());
      fields.get(key).add(type);
    }
  }
  return [...fields.entries()]
    .map(([field, types]) => `${field}: ${[...types].join("|")}`)
    .join("\n");
}
