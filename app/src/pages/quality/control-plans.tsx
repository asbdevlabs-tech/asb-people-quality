import * as React from "react";
import { ClipboardCheck, Plus } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { controlPlans } from "@/data";
import { formatDateTR } from "@/lib/utils";

const stageLabels = { giris: "IQC", surec: "IPQC", son: "OQC", denetim: "Denetim" };

export function ControlPlansPage() {
  return (
    <div>
      <PageHeader
        title="Kontrol Planları"
        description="Ürün, parametre ve örnekleme yönetimi."
        breadcrumbs={[{ label: "Kalite", to: "/quality" }, { label: "Kontrol Planları" }]}
        actions={<Button size="sm"><Plus className="h-4 w-4" /> Yeni Plan</Button>}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {controlPlans.map((p) => (
          <Card key={p.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <Badge variant="muted" size="sm">{stageLabels[p.stage]}</Badge>
                <Badge variant="outline" size="sm">{p.version}</Badge>
              </div>
              <CardTitle className="text-base mt-2">{p.productName}</CardTitle>
              <CardDescription>{p.code} · {p.productCode}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {p.parameters.map((par) => (
                  <div key={par.code} className="rounded-md border border-border/60 p-2.5">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-sm font-medium">{par.name}</span>
                      <span className="text-xs text-muted-foreground tabular-nums">{par.spec} {par.tolerance}</span>
                    </div>
                    <div className="text-[11px] text-muted-foreground">{par.method} · {par.sampleFrequency}</div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                <span>Geçerli: {formatDateTR(p.validFrom)}</span>
                <StatusBadge status={p.status} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
