import * as React from "react";
import { Box, Plus } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable, type Column } from "@/components/shared/data-table";
import { KpiCard } from "@/components/shared/kpi-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { quarantineLots } from "@/data";
import type { QuarantineLot } from "@/types";
import { formatDateTR } from "@/lib/utils";

export function QuarantinePage() {
  const cols: Column<QuarantineLot>[] = [
    { key: "code", header: "Kod", cell: (r) => <span className="font-mono text-xs">{r.code}</span> },
    { key: "product", header: "Ürün", cell: (r) => <div><div className="text-sm font-medium">{r.productName}</div><div className="text-[11px] text-muted-foreground">{r.productCode}</div></div> },
    { key: "qty", header: "Miktar", align: "right", cell: (r) => <span className="text-sm tabular-nums">{r.quantity} {r.unit}</span> },
    { key: "loc", header: "Lokasyon", cell: (r) => <Badge variant="outline" size="sm">{r.warehouseLocation}</Badge> },
    { key: "reason", header: "Sebep", cell: (r) => <span className="text-sm">{r.reason}</span> },
    { key: "date", header: "Giriş", cell: (r) => <span className="text-xs">{formatDateTR(r.enteredAt)}</span> },
    { key: "decision", header: "Karar", cell: (r) => r.decision ? <Badge variant={r.decision === "fire" ? "danger" : r.decision === "iade" ? "warning" : "info"} size="sm">{r.decision}</Badge> : "—" },
    { key: "status", header: "Durum", cell: (r) => <StatusBadge status={r.status} /> },
  ];
  return (
    <div>
      <PageHeader
        title="Karantina"
        description="Karantinaya alınan partilerin yönetimi ve karar süreci."
        breadcrumbs={[{ label: "Kalite", to: "/quality" }, { label: "Karantina" }]}
        actions={<Button size="sm"><Plus className="h-4 w-4" /> Karantinaya Al</Button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <KpiCard label="Toplam Parti" value={quarantineLots.length} icon={<Box className="h-4 w-4" />} variant="primary" />
        <KpiCard label="Karantinada" value={quarantineLots.filter((q) => q.status === "karantinada").length} variant="warning" />
        <KpiCard label="Karar Verildi" value={quarantineLots.filter((q) => q.status === "karar_verildi").length} variant="info" />
        <KpiCard label="Toplam Adet" value={quarantineLots.reduce((s, q) => s + q.quantity, 0)} variant="default" />
      </div>
      <DataTable data={quarantineLots} columns={cols} rowKey={(r) => r.id} />
    </div>
  );
}
