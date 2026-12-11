"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRupiah } from "@/lib/utils";
import type { DailySalesFigure } from "@/types/models";

const DAY_LABELS: Record<number, string> = {
  0: "Minggu",
  1: "Senin",
  2: "Selasa",
  3: "Rabu",
  4: "Kamis",
  5: "Jumat",
  6: "Sabtu",
};

const DAY_FULL: Record<number, string> = {
  0: "Minggu",
  1: "Senin",
  2: "Selasa",
  3: "Rabu",
  4: "Kamis",
  5: "Jumat",
  6: "Sabtu",
};

export function SalesChart({ data }: { data: DailySalesFigure[] }) {
  const chartData = data.map((d) => ({
    day: DAY_LABELS[d.day_of_week],
    dayFull: DAY_FULL[d.day_of_week],
    total: Number(d.total),
  }));

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>Penjualan Harian (Senin - Minggu)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--line)" />
              <XAxis
                dataKey="day"
                axisLine={{ stroke: "var(--line)" }}
                tickLine={{ stroke: "var(--line)" }}
                tick={{ fontSize: 12, fill: "var(--muted)" }}
              />
              <YAxis
                tickFormatter={(v) => formatRupiah(v)}
                axisLine={{ stroke: "var(--line)" }}
                tickLine={{ stroke: "var(--line)" }}
                tick={{ fontSize: 12, fill: "var(--muted)" }}
              />
              <Tooltip
                cursor={false}
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--line)",
                  borderRadius: "var(--radius-md)",
                  color: "var(--ink)",
                }}
                labelStyle={{ color: "var(--ink)" }}
                itemStyle={{ color: "var(--ink)" }}
                formatter={(value: number) => [formatRupiah(value), "Total Penjualan"]}
                labelFormatter={(day) => {
                  const d = chartData.find((c) => c.day === day);
                  return d?.dayFull ?? day;
                }}
              />
              <Bar dataKey="total" fill="var(--accent)" stroke="var(--accent)" radius={[4, 4, 0, 0]} name="Total Penjualan" maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
