import * as React from "react";
import { Compass, Star, Users, ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { KpiCard } from "@/components/shared/kpi-card";
import { successionPlans, careerPaths, employees } from "@/data";

export function CareerPage() {
  return (
    <div>
      <PageHeader
        title="Kariyer & Yedekleme"
        description="Kritik pozisyonlar, kariyer haritaları, yedek aday planlaması."
        breadcrumbs={[{ label: "İK", to: "/hr" }, { label: "Kariyer & Yedekleme" }]}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <KpiCard label="Kritik Pozisyon" value={successionPlans.filter((p) => p.isCritical).length} icon={<Star className="h-4 w-4" />} variant="warning" />
        <KpiCard label="Yedek Planı Olan" value={successionPlans.length} icon={<Users className="h-4 w-4" />} variant="info" />
        <KpiCard label="Kariyer Haritası" value={careerPaths.length} icon={<Compass className="h-4 w-4" />} variant="primary" />
        <KpiCard label="Hazır Yedek (Acil)" value={successionPlans.flatMap((p) => p.successors).filter((s) => s.readiness === "hazir").length} variant="success" />
      </div>

      <Tabs defaultValue="yedekleme">
        <TabsList>
          <TabsTrigger value="yedekleme">Yedekleme Planları</TabsTrigger>
          <TabsTrigger value="kariyer">Kariyer Haritaları</TabsTrigger>
        </TabsList>

        <TabsContent value="yedekleme">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {successionPlans.map((p) => (
              <Card key={p.id}>
                <CardContent className="pt-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold">{p.positionTitle}</div>
                      <div className="text-xs text-muted-foreground">Mevcut: {p.incumbentName}</div>
                    </div>
                    {p.isCritical && <Badge variant="danger">Kritik</Badge>}
                  </div>
                  <div className="mt-4 space-y-2">
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Yedek Adaylar</div>
                    {p.successors.map((s, i) => (
                      <div key={i} className="flex items-center gap-3 p-2 rounded-md border border-border/60">
                        <Avatar name={s.employeeName} size="sm" />
                        <div className="flex-1">
                          <div className="text-sm font-medium">{s.employeeName}</div>
                          <div className="text-xs text-muted-foreground">Hazırlık: {s.readiness === "hazir" ? "Hazır" : s.readiness}</div>
                        </div>
                        <Badge variant={s.readiness === "hazir" ? "success" : "info"} size="sm">{s.rating}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="kariyer">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {careerPaths.map((c) => {
              const emp = employees.find((e) => e.id === c.employeeId);
              if (!emp) return null;
              return (
                <Card key={c.id}>
                  <CardContent className="pt-5">
                    <div className="flex items-center gap-3 mb-3">
                      <Avatar name={emp.fullName} size="md" />
                      <div className="flex-1">
                        <div className="font-semibold">{emp.fullName}</div>
                        <div className="text-xs text-muted-foreground">{emp.positionTitle}</div>
                      </div>
                      <Badge variant="info">{c.readinessLevel === "hazir" ? "Hazır" : c.readinessLevel}</Badge>
                    </div>
                    <div className="flex items-center gap-2 text-sm py-2 border-y border-border/60">
                      <span className="text-muted-foreground">{emp.positionTitle}</span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      <span className="font-semibold">{c.targetPositionTitle}</span>
                    </div>
                    <div className="mt-3">
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Gelişim İhtiyaçları</div>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {c.developmentNeeds.map((n) => <Badge key={n} variant="muted" size="sm">{n}</Badge>)}
                      </div>
                      {c.mentor && <div className="text-xs text-muted-foreground mt-2">Mentör: <strong className="text-foreground">{c.mentor}</strong></div>}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
