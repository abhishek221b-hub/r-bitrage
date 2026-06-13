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
    return <p className="py-10 text-center text-sm text-taupe">No switchable savings in your current selection.</p>;
  }

  return (
    <div style={{ height: Math.max(220, data.length * 44) }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 24, top: 4, bottom: 4 }}>
          <CartesianGrid horizontal={false} stroke="#E6DBC6" />
          <XAxis
            type="number"
            tick={{ fill: "#7C7263", fontSize: 12 }}
            tickFormatter={(v: number) => `₹${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}k`}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={130}
            tick={{ fill: "#2B2722", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(43,39,34,0.04)" }}
            contentStyle={{
              background: "#FCFAF3",
              border: "1px solid #E6DBC6",
              borderRadius: 12,
              color: "#2B2722",
              fontSize: 13,
              boxShadow: "0 8px 24px -8px rgba(43,39,34,0.2)",
            }}
            formatter={(value) => [formatINR(Number(value)), "Savings"]}
          />
          <Bar dataKey="savings" radius={[0, 6, 6, 0]} maxBarSize={22} isAnimationActive={false}>
            {data.map((d) => (
              <Cell key={d.name} fill={d.color} fillOpacity={0.88} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
