import * as React from "react";
import { ClipboardCheck } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { DataTable, type Column } from "@/components/shared/data-table";
import { productionOrders } from "@/data";
import type { ProductionOrder } from "@/types";
import { formatDateTR } from "@/lib/utils";

export function ProductionOrdersPage() {
  const cols: Column<ProductionOrder>[] = [
    { key: "code", header: "İş Emri", cell: (r) => <span className="font-mono text-xs">{r.code}</span> },
    { key: "product", header: "Ürün", cell: (r) => <div><div className="text-sm font-medium">{r.productName}</div><div className="text-xs text-muted-foreground">{r.productCode}</div></div> },
    { key: "qty", header: "Adet", align: "right", cell: (r) => <span className="text-sm tabular-nums">{r.quantity}</span> },
    { key: "dates", header: "Tarihler", cell: (r) => <span className="text-xs">{formatDateTR(r.startDate)} → {formatDateTR(r.dueDate)}</span> },
    { key: "progress", header: "İlerleme", cell: (r) => <div className="flex items-center gap-2"><Progress value={r.progress} className="w-24" /><span className="text-xs tabular-nums">{r.progress}%</span></div> },
    { key: "machines", header: "Makineler", cell: (r) => <Badge variant="muted" size="sm">{r.assignedMachines.length} makine</Badge> },
    { key: "status", header: "Durum", cell: (r) => <Badge variant={r.status === "devam" ? "info" : r.status === "tamamlandi" ? "success" : "muted"}>{r.status}</Badge> },
  ];
  return (
    <div>
      <PageHeader title="İş Emirleri" breadcrumbs={[{ label: "Üretim", to: "/production" }, { label: "İş Emirleri" }]} />
      <DataTable data={productionOrders} columns={cols} rowKey={(r) => r.id} />
    </div>
  );
}
