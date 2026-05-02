import * as React from "react";
import { cn } from "@/lib/utils";

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  variant?: "default" | "success" | "warning" | "danger";
  size?: "xs" | "sm" | "md";
}

export function Progress({ value, max = 100, variant = "default", size = "sm", className, ...props }: ProgressProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const sizeClass = { xs: "h-1", sm: "h-1.5", md: "h-2.5" }[size];
  const variantClass = {
    default: "bg-primary",
    success: "bg-success",
    warning: "bg-warning",
    danger: "bg-destructive",
  }[variant];
  return (
    <div className={cn("w-full overflow-hidden rounded-full bg-muted", sizeClass, className)} {...props}>
      <div className={cn("h-full transition-all", variantClass)} style={{ width: `${pct}%` }} />
    </div>
  );
}
