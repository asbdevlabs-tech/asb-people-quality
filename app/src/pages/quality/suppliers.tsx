import * as React from "react";
import { Truck, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { KpiCard } from "@/components/shared/kpi-card";
import { supplierScores } from "@/data";
import { formatTRY } from "@/lib/utils";

const ratingColors = { A: "success", B: "info", C: "warning", D: "danger" } as const;

export function SuppliersPage() {
  return (
    <div>
      <PageHeader
        title="Tedarikçi Kalite Skor Tablosu"
        description="Tedarikçi performansı, NCR sayısı, zamanında teslimat ve hata oranları."
        breadcrumbs={[{ label: "Kalite", to: "/quality" }, { label: "Tedarikçi Kalite" }]}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <KpiCard label="Toplam Tedarikçi" value={supplierScores.length} icon={<Truck className="h-4 w-4" />} variant="primary" />
        <KpiCard label="A Sınıfı" value={supplierScores.filter((s) => s.rating === "A").length} variant="success" />
        <KpiCard label="C-D Risk" value={supplierScores.filter((s) => s.rating === "C" || s.rating === "D").length} variant="warning" />
        <KpiCard label="Toplam Harcama" value={formatTRY(supplierScores.reduce((s, x) => s + x.totalSpend, 0))} variant="info" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {supplierScores.map((s) => (
          <Card key={s.supplierId}>
            <CardContent className="pt-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-semibold">{s.supplierName}</div>
                  <div className="text-xs text-muted-foreground">{s.category}</div>
                </div>
                <div className="flex items-center gap-2">
                  {s.trend === "yukseliyor" ? <TrendingUp className="h-4 w-4 text-success" /> : s.trend === "duşuyor" ? <TrendingDown className="h-4 w-4 text-destructive" /> : <Minus className="h-4 w-4 text-muted-foreground" />}
                  <Badge variant={ratingColors[s.rating]}>{s.rating}</Badge>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-3">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Kabul</div>
                  <div className="text-lg font-semibold tabular-nums">{s.acceptanceRate}%</div>
                  <Progress value={s.acceptanceRate} className="mt-1" variant={s.acceptanceRate >= 90 ? "success" : "default"} />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Z. Teslimat</div>
                  <div className="text-lg font-semibold tabular-nums">{s.onTimeDelivery}%</div>
                  <Progress value={s.onTimeDelivery} className="mt-1" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">NCR</div>
                  <div className="text-lg font-semibold tabular-nums">{s.ncrCount}</div>
                </div>
              </div>
              <div className="text-xs text-muted-foreground flex items-center justify-between border-t border-border pt-2.5">
                <span>Hata oranı: <strong className="text-foreground">{s.averageDefectRate}%</strong></span>
                <span>Harcama: <strong className="text-foreground">{formatTRY(s.totalSpend)}</strong></span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
