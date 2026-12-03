"use client";

import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { formatBucket, formatMoney, formatMoneyShort } from "@/lib/format";
import type { AdminStats } from "@/types/stats";

const config = {
  revenue: { label: "Revenue", color: "var(--chart-1)" },
} satisfies ChartConfig;

// Revenue per day or month. One series, so the card title names it (no legend);
// hovering shows the exact amount and booking count.
export function RevenueChart({ series }: { series: AdminStats["series"] }) {
  const data = series.map((s) => ({ ...s, name: formatBucket(s.key) }));
  return (
    <>
      <ChartContainer config={config} className="aspect-auto h-64 w-full">
        <LineChart data={data} margin={{ left: 4, right: 12 }}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="name"
            tickLine={false}
            axisLine={false}
            minTickGap={24}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={56}
            tickFormatter={formatMoneyShort}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                formatter={(v, _n, item) => (
                  <span className="tabular-nums">
                    {formatMoney(Number(v))} · {item.payload.bookings} bookings
                  </span>
                )}
              />
            }
          />
          <Line
            dataKey="revenue"
            type="monotone"
            stroke="var(--color-revenue)"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        </LineChart>
      </ChartContainer>
      <table className="sr-only">
        <caption>Revenue</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.key}>
              <th scope="row">{d.name}</th>
              <td>{formatMoney(d.revenue)}</td>
              <td>{d.bookings} bookings</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
