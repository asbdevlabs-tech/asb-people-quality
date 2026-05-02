import * as React from "react";
import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

interface KpiCardProps {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  delta?: number;
  deltaSuffix?: string;
  trend?: "up" | "down" | "flat";
  positiveDirection?: "up" | "down"; // ne pozitif sayılır
  hint?: React.ReactNode;
  variant?: "default" | "primary" | "success" | "warning" | "danger" | "info";
  className?: string;
}

const variantBg: Record<string, string> = {
  default: "bg-card",
  primary: "bg-primary/5",
  success: "bg-success/5",
  warning: "bg-warning/5",
  danger: "bg-destructive/5",
  info: "bg-info/5",
};

const variantIconBg: Record<string, string> = {
  default: "bg-muted text-muted-foreground",
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/15 text-warning-foreground",
  danger: "bg-destructive/10 text-destructive",
  info: "bg-info/10 text-info",
};

export function KpiCard({ label, value, icon, delta, deltaSuffix = "%", trend, positiveDirection = "up", hint, variant = "default", className }: KpiCardProps) {
  const computedTrend = trend ?? (delta == null ? "flat" : delta > 0 ? "up" : delta < 0 ? "down" : "flat");
  const isPositive = computedTrend === positiveDirection;
  const isNegative = computedTrend !== "flat" && !isPositive;
  return (
    <Card className={cn("p-4 flex flex-col gap-3 hover:shadow-card-hover transition-shadow", variantBg[variant], className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</div>
        {icon && (
          <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center shrink-0", variantIconBg[variant])}>
            {icon}
          </div>
        )}
      </div>
      <div className="flex items-baseline gap-2 flex-wrap">
        <div className="text-2xl font-semibold tracking-tight">{value}</div>
        {delta !== undefined && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 text-xs font-medium rounded-full px-1.5 py-0.5",
              isPositive && "bg-success/10 text-success",
              isNegative && "bg-destructive/10 text-destructive",
              !isPositive && !isNegative && "bg-muted text-muted-foreground"
            )}
          >
            {computedTrend === "up" ? <ArrowUp className="h-3 w-3" /> : computedTrend === "down" ? <ArrowDown className="h-3 w-3" /> : <Minus className="h-3 w-3" />}
            {Math.abs(delta).toFixed(1).replace(".", ",")}{deltaSuffix}
          </span>
        )}
      </div>
      {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
    </Card>
  );
}
