"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const chartData: any[] = [];

const chartConfig = {
  present: {
    label: "Present",
    color: "hsl(var(--primary))",
  },
  absent: {
    label: "Absent",
    color: "hsl(var(--destructive))",
  },
} satisfies ChartConfig;

export function AttendanceChart() {
  return (
    <ChartContainer config={chartConfig} className="min-h-[250px] w-full">
      <BarChart
        accessibilityLayer
        data={chartData}
        margin={{
          top: 20,
        }}
      >
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="date"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
        />
        <YAxis
          tickFormatter={(value) => `${value}%`}
        />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent indicator="dot" />}
        />
        <Bar dataKey="present" fill="var(--color-present)" radius={4} stackId="a" />
        <Bar dataKey="absent" fill="var(--color-absent)" radius={4} stackId="a" />
      </BarChart>
    </ChartContainer>
  );
}
