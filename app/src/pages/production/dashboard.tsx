import * as React from "react";
import { Factory, Cog, ClipboardCheck } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { KpiCard } from "@/components/shared/kpi-card";
import { productionOrders, machines } from "@/data";
import { formatDateTR } from "@/lib/utils";

export function ProductionDashboard() {
  return (
    <div>
      <PageHeader
        title="Üretim Genel Bakış"
        description="Üretim emirleri, makine durumu ve hat performansı."
        breadcrumbs={[{ label: "Üretim" }]}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <KpiCard label="Aktif İş Emri" value={productionOrders.filter((o) => o.status === "devam").length} icon={<ClipboardCheck className="h-4 w-4" />} variant="primary" />
        <KpiCard label="Aktif Makine" value={machines.filter((m) => m.status === "aktif").length} icon={<Cog className="h-4 w-4" />} variant="success" />
        <KpiCard label="Bakımda" value={machines.filter((m) => m.status === "bakim").length} variant="warning" />
        <KpiCard label="Toplam Üretim" value={productionOrders.reduce((s, o) => s + o.quantity, 0)} variant="info" />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Aktif İş Emirleri</CardTitle>
          <CardDescription>Devam eden üretim siparişleri</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {productionOrders.map((o) => (
            <div key={o.id} className="rounded-md border border-border p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <div className="font-semibold">{o.code} · {o.productName}</div>
                  <div className="text-xs text-muted-foreground">{o.quantity} adet · Termin {formatDateTR(o.dueDate)}</div>
                </div>
                <Badge variant={o.status === "devam" ? "info" : o.status === "tamamlandi" ? "success" : "muted"}>{o.status}</Badge>
              </div>
              <div className="flex items-center gap-3">
                <Progress value={o.progress} className="flex-1" variant={o.progress >= 80 ? "success" : "default"} />
                <span className="text-sm font-bold tabular-nums w-12">{o.progress}%</span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
