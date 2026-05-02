import * as React from "react";
import { TrendingUp, Target, Award, Filter } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { DataTable, type Column } from "@/components/shared/data-table";
import { KpiCard } from "@/components/shared/kpi-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { BarChartCard, COLORS } from "@/components/charts/charts";
import { performanceReviews, performanceGoals, employees } from "@/data";
import type { PerformanceReview } from "@/types";

export function PerformancePage() {
  const cols: Column<PerformanceReview>[] = [
    { key: "name", header: "Personel", cell: (r) => <div className="flex items-center gap-2"><Avatar name={r.employeeName} size="sm" /><span className="text-sm font-medium">{r.employeeName}</span></div> },
    { key: "period", header: "Dönem", cell: (r) => <Badge variant="outline" size="sm">{r.period}</Badge> },
    { key: "overall", header: "Genel", align: "right", sortable: true, sortKey: (r) => r.overallScore, cell: (r) => (
      <div className="flex items-center gap-2 justify-end">
        <Progress value={r.overallScore} className="w-20" variant={r.overallScore >= 85 ? "success" : r.overallScore >= 70 ? "default" : "warning"} />
        <span className="text-sm font-bold tabular-nums w-9">{r.overallScore}</span>
      </div>
    ) },
    { key: "comp", header: "Yetkinlik", align: "right", cell: (r) => <span className="text-sm tabular-nums">{r.competencyScore}</span> },
    { key: "goals", header: "Hedefler", align: "right", cell: (r) => <span className="text-sm tabular-nums">{r.goalsScore}</span> },
    { key: "kpi", header: "Üretim KPI", align: "right", cell: (r) => <span className="text-sm tabular-nums">{r.productionKpiScore ?? "—"}</span> },
    { key: "att", header: "Devam", align: "right", cell: (r) => <span className="text-sm tabular-nums">{r.attendanceScore ?? "—"}</span> },
    { key: "status", header: "Durum", cell: (r) => <StatusBadge status={r.status} /> },
  ];

  const dist = [
    { name: "<60", count: performanceReviews.filter((r) => r.overallScore < 60).length },
    { name: "60-69", count: performanceReviews.filter((r) => r.overallScore >= 60 && r.overallScore < 70).length },
    { name: "70-79", count: performanceReviews.filter((r) => r.overallScore >= 70 && r.overallScore < 80).length },
    { name: "80-89", count: performanceReviews.filter((r) => r.overallScore >= 80 && r.overallScore < 90).length },
    { name: "90-100", count: performanceReviews.filter((r) => r.overallScore >= 90).length },
  ];

  return (
    <div>
      <PageHeader
        title="Performans Yönetimi"
        description="Hedefler, 360° değerlendirme, üretim KPI ve gelişim planları."
        breadcrumbs={[{ label: "İK", to: "/hr" }, { label: "Performans" }]}
        actions={<Button size="sm"><TrendingUp className="h-4 w-4" /> Yeni Değerlendirme</Button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <KpiCard label="Toplam Değerlendirme" value={performanceReviews.length} icon={<Award className="h-4 w-4" />} variant="primary" />
        <KpiCard label="Aktif Hedefler" value={performanceGoals.length} icon={<Target className="h-4 w-4" />} variant="info" />
        <KpiCard label="Ortalama Skor" value={Math.round(performanceReviews.reduce((s, r) => s + r.overallScore, 0) / performanceReviews.length)} variant="success" />
        <KpiCard label="Yüksek Performans (≥85)" value={performanceReviews.filter((r) => r.overallScore >= 85).length} variant="success" />
      </div>

      <Tabs defaultValue="liste">
        <TabsList>
          <TabsTrigger value="liste">Değerlendirmeler</TabsTrigger>
          <TabsTrigger value="dagilim">Dağılım</TabsTrigger>
          <TabsTrigger value="hedef">Hedefler</TabsTrigger>
        </TabsList>
        <TabsContent value="liste">
          <DataTable data={performanceReviews} columns={cols} rowKey={(r) => r.id} pagination={{ pageSize: 12 }} initialSort={{ key: "overall", dir: "desc" }} />
        </TabsContent>
        <TabsContent value="dagilim">
          <Card>
            <CardHeader><CardTitle>Performans Skoru Dağılımı</CardTitle></CardHeader>
            <CardContent><BarChartCard data={dist} xKey="name" series={[{ key: "count", name: "Personel", color: COLORS.primary }]} height={280} /></CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="hedef">
          <Card>
            <CardHeader><CardTitle>Hedefler ({performanceGoals.length})</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2">
                {performanceGoals.slice(0, 25).map((g) => {
                  const emp = employees.find((e) => e.id === g.employeeId);
                  return (
                    <div key={g.id} className="flex items-center gap-3 p-3 rounded-md border border-border/60">
                      <div className="h-9 w-9 rounded-md bg-info/10 text-info flex items-center justify-center"><Target className="h-4 w-4" /></div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{g.title}</div>
                        <div className="text-xs text-muted-foreground">{emp?.fullName} · {g.period} · ağırlık {g.weight}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold tabular-nums">{g.actualValue}/{g.targetValue} {g.unit}</div>
                        <Progress value={g.score ?? 0} className="w-20 mt-1" />
                      </div>
                      <StatusBadge status={g.status} />
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
