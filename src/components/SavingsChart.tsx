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
}

export function SavingsChart({ analyses }: SavingsChartProps) {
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

  return (
    <div style={{ height: Math.max(220, data.length * 44) }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 24, top: 4, bottom: 4 }}>
          <CartesianGrid horizontal={false} stroke="#e2e8f0" />
          <XAxis
            type="number"
            tick={{ fill: "#64748b", fontSize: 12 }}
            tickFormatter={(v: number) => `₹${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}k`}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={130}
            tick={{ fill: "#0f172a", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(15,23,42,0.04)" }}
            contentStyle={{
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: 12,
              color: "#0f172a",
              fontSize: 13,
              boxShadow: "0 8px 24px -8px rgba(15,23,42,0.15)",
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
