import * as React from "react";
import { GraduationCap, Calendar, Award, Plus, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { DataTable, type Column } from "@/components/shared/data-table";
import { KpiCard } from "@/components/shared/kpi-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { trainingPrograms, trainingSessions, trainingRecords } from "@/data";
import type { TrainingSession } from "@/types";
import { formatDateTR } from "@/lib/utils";

export function TrainingPage() {
  const sessionCols: Column<TrainingSession>[] = [
    { key: "title", header: "Eğitim", cell: (r) => <div><div className="text-sm font-medium">{r.programTitle}</div><div className="text-xs text-muted-foreground">{r.location}</div></div> },
    { key: "date", header: "Tarih", cell: (r) => <span className="text-sm">{formatDateTR(r.date)} · {r.startTime}</span> },
    { key: "fill", header: "Doluluk", cell: (r) => (
      <div className="flex items-center gap-2">
        <Progress value={(r.enrolled / r.capacity) * 100} className="w-20" />
        <span className="text-xs tabular-nums">{r.enrolled}/{r.capacity}</span>
      </div>
    ) },
    { key: "completed", header: "Tamamlayan", align: "right", cell: (r) => <span className="text-sm tabular-nums">{r.completed}</span> },
    { key: "status", header: "Durum", cell: (r) => <StatusBadge status={r.status} /> },
  ];

  const upcoming = trainingSessions.filter((s) => s.status === "planlandi");
  const completed = trainingRecords.filter((r) => r.status === "tamamlandi").length;
  const completionRate = Math.round((completed / Math.max(1, trainingRecords.length)) * 100);
  const expiringCerts = trainingRecords.filter((r) => r.validUntil && new Date(r.validUntil).getTime() - Date.now() < 60 * 86400000 && new Date(r.validUntil).getTime() > Date.now()).length;

  return (
    <div>
      <PageHeader
        title="Eğitim & Gelişim"
        description="Zorunlu eğitimler, e-öğrenme, sertifika takibi ve katılımcı yönetimi."
        breadcrumbs={[{ label: "İK", to: "/hr" }, { label: "Eğitim" }]}
        actions={<Button size="sm"><Plus className="h-4 w-4" /> Yeni Eğitim Planla</Button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <KpiCard label="Aktif Programlar" value={trainingPrograms.length} icon={<GraduationCap className="h-4 w-4" />} variant="primary" />
        <KpiCard label="Yaklaşan Oturum" value={upcoming.length} icon={<Calendar className="h-4 w-4" />} variant="info" />
        <KpiCard label="Tamamlama Oranı" value={`%${completionRate}`} icon={<Award className="h-4 w-4" />} variant="success" />
        <KpiCard label="Bitmesine Yakın Sertifika" value={expiringCerts} variant="warning" hint="60 gün içinde" />
      </div>

      <Tabs defaultValue="program">
        <TabsList>
          <TabsTrigger value="program">Eğitim Programları</TabsTrigger>
          <TabsTrigger value="session">Oturumlar</TabsTrigger>
          <TabsTrigger value="zorunlu">Zorunlu Eğitimler</TabsTrigger>
        </TabsList>

        <TabsContent value="program">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {trainingPrograms.map((p) => (
              <Card key={p.id}>
                <CardContent className="pt-5">
                  <div className="flex items-start justify-between">
                    <Badge variant={p.isMandatory ? "warning" : "outline"} size="sm">{p.isMandatory ? "Zorunlu" : "Opsiyonel"}</Badge>
                    <Badge variant="muted" size="sm">{p.code}</Badge>
                  </div>
                  <div className="mt-2.5">
                    <div className="font-semibold">{p.title}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{p.type} · {p.format.replace("_"," ")}</div>
                  </div>
                  <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                    <span><Calendar className="h-3 w-3 inline mr-1" /> {p.durationHours}s</span>
                    {p.validityMonths && <span><Award className="h-3 w-3 inline mr-1" /> {p.validityMonths}ay geçerli</span>}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="session">
          <DataTable data={trainingSessions} columns={sessionCols} rowKey={(r) => r.id} pagination={{ pageSize: 12 }} />
        </TabsContent>

        <TabsContent value="zorunlu">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Zorunlu Eğitim Uyumluluk</CardTitle>
                <div className="flex items-center gap-2 text-xs">
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  <span className="text-muted-foreground">AI: Süresi dolan personeller için otomatik plan önerildi</span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {trainingPrograms.filter((p) => p.isMandatory).map((p) => {
                  const records = trainingRecords.filter((r) => r.programId === p.id);
                  const valid = records.filter((r) => r.status === "tamamlandi" && (!r.validUntil || new Date(r.validUntil) > new Date())).length;
                  const total = records.length;
                  const pct = Math.round((valid / Math.max(1, total)) * 100);
                  return (
                    <div key={p.id} className="rounded-md border border-border p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <div className="font-semibold text-sm">{p.title}</div>
                          <div className="text-xs text-muted-foreground">{p.code} · {p.durationHours} saat</div>
                        </div>
                        <Badge variant={pct >= 90 ? "success" : pct >= 70 ? "warning" : "danger"}>{pct}% uyum</Badge>
                      </div>
                      <Progress value={pct} variant={pct >= 90 ? "success" : pct >= 70 ? "default" : "warning"} />
                      <div className="text-xs text-muted-foreground mt-2">{valid} geçerli / {total} kayıt</div>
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
