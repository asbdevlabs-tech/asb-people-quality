import * as React from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface FilterBarProps {
  search?: { value: string; onChange: (v: string) => void; placeholder?: string };
  children?: React.ReactNode;
  rightSlot?: React.ReactNode;
  className?: string;
}

export function FilterBar({ search, children, rightSlot, className }: FilterBarProps) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2 mb-4", className)}>
      {search && (
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <input
            type="search"
            value={search.value}
            onChange={(e) => search.onChange(e.target.value)}
            placeholder={search.placeholder ?? "Ara..."}
            className="h-9 w-full rounded-md border border-input bg-card pl-9 pr-3 py-1.5 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-ring"
          />
        </div>
      )}
      {children}
      <div className="ml-auto flex items-center gap-2">{rightSlot}</div>
    </div>
  );
}
