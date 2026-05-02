import * as React from "react";
import { Building2, Users } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { departments, positions, employees } from "@/data";

export function OrganizationPage() {
  return (
    <div>
      <PageHeader title="Organizasyon" description="Departmanlar, pozisyonlar ve maliyet merkezi tanımları." breadcrumbs={[{ label: "Ayarlar", to: "/settings" }, { label: "Organizasyon" }]} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle>Departmanlar</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {departments.map((d) => {
                const count = employees.filter((e) => e.departmentId === d.id).length;
                return (
                  <div key={d.id} className="flex items-center gap-3 p-3 rounded-md border border-border/60">
                    <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center"><Building2 className="h-4 w-4" /></div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">{d.name}</div>
                      <div className="text-xs text-muted-foreground">{d.code} · {d.costCenter ?? "—"}</div>
                    </div>
                    <Badge variant="muted" size="sm"><Users className="h-3 w-3 mr-0.5" />{count}</Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Pozisyonlar</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {positions.map((p) => {
                const count = employees.filter((e) => e.positionId === p.id).length;
                return (
                  <div key={p.id} className="flex items-center justify-between p-3 rounded-md border border-border/60">
                    <div>
                      <div className="text-sm font-medium">{p.title}</div>
                      <div className="text-xs text-muted-foreground">{p.level} · {p.jobFamily}</div>
                    </div>
                    <Badge variant="muted" size="sm">{count}</Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
