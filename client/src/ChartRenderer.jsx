import {
  Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";
import { BarChart3 } from "lucide-react";

const colors = ["#6d5efc", "#24b8a5", "#f5a544", "#ed7297", "#5099e8", "#a77be8"];

export default function ChartRenderer({ result }) {
  const config = result?.chartConfig || {};
  const rows = result?.resultRows || [];
  const data = rows.map((row) => ({
    ...row,
    label: config.xKey ? String(row[config.xKey] ?? "—") : String(row._id ?? "Result"),
    value: Number(config.yKey ? row[config.yKey] : Object.values(row).find((value) => typeof value === "number")) || 0
  }));
  const type = config.type || "table";

  if (!rows.length) return <div className="empty-chart"><BarChart3 size={25} /><span>No rows returned</span></div>;
  if (type === "kpi") {
    const value = data[0]?.value ?? Object.values(rows[0]).find((item) => typeof item === "number") ?? "—";
    return <div className="kpi-wrap"><div className="kpi-value">{typeof value === "number" ? value.toLocaleString(undefined, { maximumFractionDigits: 2 }) : value}</div><div className="kpi-label">{config.title || config.yKey || "Metric"}</div></div>;
  }
  if (type === "pie") {
    return <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><PieChart><Tooltip /><Pie data={data} dataKey="value" nameKey="label" innerRadius={58} outerRadius={104} paddingAngle={3}>{data.map((_, index) => <Cell key={index} fill={colors[index % colors.length]} />)}</Pie></PieChart></ResponsiveContainer></div>;
  }
  if (type === "bar" || type === "line") {
    const Chart = type === "line" ? LineChart : BarChart;
    return <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><Chart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 4 }}>
      <CartesianGrid stroke="#eef0f5" vertical={false} />
      <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#85899a" }} axisLine={false} tickLine={false} />
      <YAxis tick={{ fontSize: 11, fill: "#85899a" }} axisLine={false} tickLine={false} />
      <Tooltip cursor={{ fill: "#f7f6ff" }} />
      {type === "line" ? <Line type="monotone" dataKey="value" stroke="#6d5efc" strokeWidth={3} dot={{ fill: "#6d5efc", r: 4 }} /> : <Bar dataKey="value" fill="#6d5efc" radius={[5, 5, 0, 0]} />}
    </Chart></ResponsiveContainer></div>;
  }
  const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))].slice(0, 7);
  return <div className="table-wrap"><table><thead><tr>{columns.map((key) => <th key={key}>{key}</th>)}</tr></thead><tbody>{rows.slice(0, 12).map((row, index) => <tr key={index}>{columns.map((key) => <td key={key}>{row[key] instanceof Object ? JSON.stringify(row[key]) : String(row[key] ?? "—")}</td>)}</tr>)}</tbody></table></div>;
}
