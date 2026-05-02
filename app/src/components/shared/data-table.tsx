import * as React from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: React.ReactNode;
  cell: (row: T, index: number) => React.ReactNode;
  className?: string;
  headerClassName?: string;
  sortable?: boolean;
  sortKey?: (row: T) => string | number | Date;
  align?: "left" | "center" | "right";
  width?: string | number;
  sticky?: boolean;
}

export interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  rowKey: (row: T, index: number) => string;
  empty?: React.ReactNode;
  onRowClick?: (row: T) => void;
  size?: "sm" | "md";
  hover?: boolean;
  pagination?: { pageSize?: number };
  className?: string;
  initialSort?: { key: string; dir: "asc" | "desc" };
}

export function DataTable<T>({ data, columns, rowKey, empty, onRowClick, size = "md", hover = true, pagination, className, initialSort }: DataTableProps<T>) {
  const [sort, setSort] = React.useState<{ key: string; dir: "asc" | "desc" } | null>(initialSort ?? null);
  const [page, setPage] = React.useState(0);
  const pageSize = pagination?.pageSize ?? 0;

  const sortedData = React.useMemo(() => {
    if (!sort) return data;
    const col = columns.find((c) => c.key === sort.key);
    if (!col) return data;
    const arr = [...data];
    arr.sort((a, b) => {
      const av = col.sortKey ? col.sortKey(a) : (col.cell(a, 0) as any);
      const bv = col.sortKey ? col.sortKey(b) : (col.cell(b, 0) as any);
      const va = av instanceof Date ? av.getTime() : av;
      const vb = bv instanceof Date ? bv.getTime() : bv;
      if (va == null && vb == null) return 0;
      if (va == null) return 1;
      if (vb == null) return -1;
      if (typeof va === "number" && typeof vb === "number") return sort.dir === "asc" ? va - vb : vb - va;
      const s1 = String(va).toLocaleLowerCase("tr-TR");
      const s2 = String(vb).toLocaleLowerCase("tr-TR");
      return sort.dir === "asc" ? s1.localeCompare(s2, "tr") : s2.localeCompare(s1, "tr");
    });
    return arr;
  }, [data, sort, columns]);

  const paged = pageSize ? sortedData.slice(page * pageSize, (page + 1) * pageSize) : sortedData;
  const totalPages = pageSize ? Math.max(1, Math.ceil(sortedData.length / pageSize)) : 1;

  React.useEffect(() => { if (page >= totalPages) setPage(0); }, [totalPages, page]);

  const cellPad = size === "sm" ? "px-3 py-2 text-xs" : "px-4 py-2.5 text-sm";

  return (
    <div className={cn("overflow-hidden rounded-xl border border-border bg-card", className)}>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              {columns.map((col) => {
                const isSorted = sort?.key === col.key;
                return (
                  <th
                    key={col.key}
                    style={{ width: col.width }}
                    className={cn(
                      cellPad,
                      "font-medium text-muted-foreground tracking-wide uppercase text-[11px]",
                      col.align === "center" && "text-center",
                      col.align === "right" && "text-right",
                      col.headerClassName
                    )}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
                        onClick={() => {
                          setSort((s) =>
                            s?.key === col.key ? { key: col.key, dir: s.dir === "asc" ? "desc" : "asc" } : { key: col.key, dir: "asc" }
                          );
                        }}
                      >
                        {col.header}
                        {isSorted ? (
                          sort?.dir === "asc" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
                        ) : (
                          <ArrowUpDown className="h-3 w-3 opacity-40" />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {paged.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center text-muted-foreground">
                  {empty ?? "Kayıt bulunamadı."}
                </td>
              </tr>
            ) : (
              paged.map((row, i) => (
                <tr
                  key={rowKey(row, i)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn(
                    "border-b border-border last:border-0 transition-colors",
                    hover && "hover:bg-muted/40",
                    onRowClick && "cursor-pointer"
                  )}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        cellPad,
                        col.align === "center" && "text-center",
                        col.align === "right" && "text-right",
                        col.className
                      )}
                    >
                      {col.cell(row, i)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {pageSize > 0 && (
        <div className="flex items-center justify-between border-t border-border bg-muted/20 px-3 py-2 text-xs text-muted-foreground">
          <span>
            Toplam <strong className="text-foreground">{sortedData.length}</strong> kayıt
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="px-2 py-1 rounded-md border border-border bg-card disabled:opacity-50 hover:bg-accent"
            >
              Önceki
            </button>
            <span>
              Sayfa <strong className="text-foreground">{page + 1}</strong> / {totalPages}
            </span>
            <button
              type="button"
              disabled={page + 1 >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              className="px-2 py-1 rounded-md border border-border bg-card disabled:opacity-50 hover:bg-accent"
            >
              Sonraki
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
