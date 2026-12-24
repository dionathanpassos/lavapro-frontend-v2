import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatMoney } from "../../lib/format";

const compact = new Intl.NumberFormat("pt-BR", {
  notation: "compact",
  maximumFractionDigits: 2,
});
const tick = {
  fill: "var(--color-support)",
  fontSize: "0.75rem",
  fontWeight: 600,
};
function civil(date) {
  return date.split("-").reverse().join("/");
}
function Details({ active, payload }) {
  const row = payload?.[0]?.payload;
  if (!active || !row?.date) return null;
  return (
    <div
      role="tooltip"
      className="rounded-control bg-sidebar px-2 py-1 text-xs font-bold text-surface"
    >
      {civil(row.date)} · {formatMoney(row.amount)}
    </div>
  );
}
export default function RevenueChart({ rows }) {
  // Um separador nulo interrompe a linha sem atribuir receita às datas ausentes.
  const series = rows.flatMap((row, i) =>
    i && Date.parse(row.date) - Date.parse(rows[i - 1].date) > 86400000
      ? [{ date: "", amount: null }, row]
      : [row],
  );
  return (
    <div className="mt-1 h-64 min-w-0 md:h-[316px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={series}
          margin={{ top: 44, right: 18, bottom: 4, left: 0 }}
          accessibilityLayer
          title="Receita por dia. Use as setas para consultar os valores."
        >
          <CartesianGrid
            vertical={false}
            stroke="var(--color-border)"
            strokeDasharray="4 3"
          />
          <XAxis
            dataKey="date"
            tickFormatter={(date) => civil(date).slice(0, 5)}
            tick={tick}
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            minTickGap={20}
            interval="preserveStartEnd"
          />
          <YAxis
            tickFormatter={(cents) => "R$ " + compact.format(cents / 100)}
            tick={tick}
            width="auto"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            allowDecimals={false}
            domain={([low, high]) => [
              Math.min(0, low),
              Math.max(high, low === 0 ? 4 : 0),
            ]}
          />
          <Tooltip
            content={<Details />}
            position={{ y: 4 }}
            cursor={false}
            isAnimationActive={false}
          />
          <Area
            type="linear"
            dataKey="amount"
            name="Receita"
            baseValue={0}
            stroke="var(--color-primary)"
            strokeWidth={2.5}
            fill="var(--color-accent)"
            fillOpacity={0.15}
            dot={{ r: 4, strokeWidth: 2, fill: "var(--color-surface)" }}
            activeDot={{
              r: 5,
              fill: "var(--color-primary)",
              stroke: "var(--color-surface)",
            }}
            connectNulls={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
