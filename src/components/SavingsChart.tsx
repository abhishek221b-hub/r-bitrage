import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatINR, type ServiceAnalysis } from "@/lib/calc";

interface SavingsChartProps {
  analyses: ServiceAnalysis[];
  /** light = print/report styling */
  light?: boolean;
}

export function SavingsChart({ analyses, light = false }: SavingsChartProps) {
  const data = analyses
    .filter((a) => a.savingsINR > 0 && a.verdict === "switch")
    .sort((a, b) => b.savingsINR - a.savingsINR)
    .slice(0, 10)
    .map((a) => ({
      name: a.service.name,
      savings: Math.round(a.savingsINR),
      color: a.service.brandColor,
    }));

  if (data.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-slate-500">
        No switchable savings in your current selection.
      </p>
    );
  }

  const axisColor = light ? "#475569" : "#64748b";

  return (
    <div style={{ height: Math.max(220, data.length * 44) }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 24, top: 4, bottom: 4 }}>
          <CartesianGrid
            horizontal={false}
            stroke={light ? "#e2e8f0" : "rgba(255,255,255,0.06)"}
          />
          <XAxis
            type="number"
            tick={{ fill: axisColor, fontSize: 12 }}
            tickFormatter={(v: number) => `₹${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}k`}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={130}
            tick={{ fill: light ? "#0f172a" : "#cbd5e1", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: light ? "rgba(15,23,42,0.04)" : "rgba(255,255,255,0.04)" }}
            contentStyle={{
              background: light ? "#ffffff" : "#0d1322",
              border: `1px solid ${light ? "#e2e8f0" : "rgba(255,255,255,0.1)"}`,
              borderRadius: 12,
              color: light ? "#0f172a" : "#f8fafc",
              fontSize: 13,
            }}
            formatter={(value) => [formatINR(Number(value)), "Savings"]}
          />
          <Bar dataKey="savings" radius={[0, 6, 6, 0]} maxBarSize={22} isAnimationActive={false}>
            {data.map((d) => (
              <Cell key={d.name} fill={d.color} fillOpacity={0.85} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
