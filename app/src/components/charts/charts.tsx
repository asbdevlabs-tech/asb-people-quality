import * as React from "react";
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, LineChart, Line,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from "recharts";

export const COLORS = {
  primary: "hsl(221, 83%, 41%)",
  primarySoft: "hsl(221, 83%, 60%)",
  success: "hsl(142, 71%, 38%)",
  warning: "hsl(38, 92%, 50%)",
  danger: "hsl(0, 72%, 51%)",
  info: "hsl(199, 89%, 48%)",
  muted: "hsl(220, 9%, 60%)",
};

export const PIE_COLORS = [
  "hsl(221, 83%, 41%)",
  "hsl(142, 71%, 38%)",
  "hsl(38, 92%, 50%)",
  "hsl(199, 89%, 48%)",
  "hsl(258, 70%, 60%)",
  "hsl(330, 70%, 55%)",
  "hsl(173, 60%, 45%)",
  "hsl(20, 80%, 55%)",
];

export const tooltipStyle = {
  contentStyle: {
    background: "hsl(var(--card))",
    border: "1px solid hsl(var(--border))",
    borderRadius: 8,
    fontSize: 12,
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  },
  cursor: { fill: "hsl(var(--muted))", fillOpacity: 0.4 },
  labelStyle: { fontWeight: 600 },
};

interface AreaProps {
  data: any[];
  xKey: string;
  series: { key: string; name: string; color?: string }[];
  height?: number;
  yFormatter?: (v: number) => string;
}

export function AreaChartCard({ data, xKey, series, height = 240, yFormatter }: AreaProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          {series.map((s, i) => (
            <linearGradient key={s.key} id={`g-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color ?? PIE_COLORS[i % PIE_COLORS.length]} stopOpacity={0.35} />
              <stop offset="100%" stopColor={s.color ?? PIE_COLORS[i % PIE_COLORS.length]} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
        <XAxis dataKey={xKey} stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} tickFormatter={yFormatter} />
        <Tooltip {...tooltipStyle} formatter={(v: any) => yFormatter ? yFormatter(v) : v} />
        {series.length > 1 && <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />}
        {series.map((s, i) => (
          <Area
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.name}
            stroke={s.color ?? PIE_COLORS[i % PIE_COLORS.length]}
            fill={`url(#g-${s.key})`}
            strokeWidth={2}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function BarChartCard({ data, xKey, series, height = 240, yFormatter, layout = "horizontal", stacked = false }: AreaProps & { layout?: "horizontal" | "vertical"; stacked?: boolean }) {
  const isVertical = layout === "vertical";
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout={layout} margin={{ top: 10, right: 10, left: isVertical ? 60 : 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={isVertical} horizontal={!isVertical} />
        {isVertical ? (
          <>
            <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} tickFormatter={yFormatter} />
            <YAxis dataKey={xKey} type="category" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} width={120} />
          </>
        ) : (
          <>
            <XAxis dataKey={xKey} stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} tickFormatter={yFormatter} />
          </>
        )}
        <Tooltip {...tooltipStyle} formatter={(v: any) => yFormatter ? yFormatter(v) : v} />
        {series.length > 1 && <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />}
        {series.map((s, i) => (
          <Bar
            key={s.key}
            dataKey={s.key}
            name={s.name}
            fill={s.color ?? PIE_COLORS[i % PIE_COLORS.length]}
            radius={isVertical ? [0, 6, 6, 0] : [6, 6, 0, 0]}
            stackId={stacked ? "a" : undefined}
            maxBarSize={isVertical ? 24 : 32}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

export function LineChartCard({ data, xKey, series, height = 240, yFormatter }: AreaProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
        <XAxis dataKey={xKey} stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} tickFormatter={yFormatter} />
        <Tooltip {...tooltipStyle} formatter={(v: any) => yFormatter ? yFormatter(v) : v} />
        {series.length > 1 && <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />}
        {series.map((s, i) => (
          <Line
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.name}
            stroke={s.color ?? PIE_COLORS[i % PIE_COLORS.length]}
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

interface DonutProps {
  data: { name: string; value: number; color?: string }[];
  height?: number;
  centerLabel?: string;
  centerValue?: string | number;
}

export function DonutChart({ data, height = 220, centerLabel, centerValue }: DonutProps) {
  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={75}
            paddingAngle={2}
            dataKey="value"
            stroke="hsl(var(--card))"
            strokeWidth={2}
          >
            {data.map((entry, i) => (
              <Cell key={`cell-${i}`} fill={entry.color ?? PIE_COLORS[i % PIE_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip {...tooltipStyle} />
        </PieChart>
      </ResponsiveContainer>
      {centerValue !== undefined && (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <div className="text-2xl font-semibold tracking-tight">{centerValue}</div>
          {centerLabel && <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5">{centerLabel}</div>}
        </div>
      )}
    </div>
  );
}
