"use client";

import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

const COLORS = ["#1D3A6B", "#7A1C2A", "#C49A6C", "#14294F", "#9F7AEA", "#0E7490", "#B45309", "#64748B"];

export default function RichChart({ config, compact = false }) {
  const data = (config?.labels || []).map((label, index) => {
    const row = { label };
    (config?.datasets || []).forEach((dataset, dataIndex) => {
      row[`series${dataIndex}`] = Number(dataset.values?.[index] || 0);
    });
    return row;
  });
  const type = ["bar", "line", "pie", "doughnut"].includes(config?.type) ? config.type : "bar";
  const showLegend = config?.showLegend !== false;
  const height = compact ? 260 : 340;

  if (!data.length) {
    return <p className="py-8 text-center text-sm text-slate-500">This chart has no data yet.</p>;
  }

  const axis = (
    <>
      <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" />
      <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748B" }} />
      <YAxis tick={{ fontSize: 11, fill: "#64748B" }} />
      <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #E2E8F0" }} />
      {showLegend && <Legend wrapperStyle={{ fontSize: 12 }} />}
    </>
  );

  return (
    <figure className="w-full">
      {config?.title && <figcaption className="mb-3 text-center text-sm font-bold text-navy-800">{config.title}</figcaption>}
      <div style={{ height }} className="w-full">
        <ResponsiveContainer width="100%" height="100%">
          {type === "bar" ? (
            <BarChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
              {axis}
              {(config?.datasets || []).map((dataset, index) => (
                <Bar key={index} dataKey={`series${index}`} name={dataset.label || `Series ${index + 1}`} fill={dataset.color || COLORS[index % COLORS.length]} radius={[4, 4, 0, 0]} />
              ))}
            </BarChart>
          ) : type === "line" ? (
            <LineChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
              {axis}
              {(config?.datasets || []).map((dataset, index) => (
                <Line key={index} type="monotone" dataKey={`series${index}`} name={dataset.label || `Series ${index + 1}`} stroke={dataset.color || COLORS[index % COLORS.length]} strokeWidth={2} dot />
              ))}
            </LineChart>
          ) : (
            <PieChart>
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #E2E8F0" }} />
              {showLegend && <Legend wrapperStyle={{ fontSize: 12 }} />}
              <Pie
                data={data.map((row, index) => ({ ...row, value: row.series0 }))}
                dataKey="value"
                nameKey="label"
                cx="50%"
                cy="50%"
                innerRadius={type === "doughnut" ? 60 : 0}
                outerRadius={100}
                label={{ fontSize: 11 }}
              >
                {(config?.labels || []).map((_, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
              </Pie>
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>
    </figure>
  );
}
