import * as React from "react";
import { UserPlus, Star, Filter, Search, Plus, Sparkles, ArrowRight, Eye, Mail, Phone } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { FilterBar } from "@/components/shared/filter-bar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select } from "@/components/ui/select";
import { DataTable, type Column } from "@/components/shared/data-table";
import { KpiCard } from "@/components/shared/kpi-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Progress } from "@/components/ui/progress";
import { jobRequisitions, candidates } from "@/data";
import type { JobRequisition, Candidate, CandidateStage } from "@/types";
import { formatDateTR } from "@/lib/utils";

const stageLabels: Record<CandidateStage, string> = {
  yeni: "Yeni",
  cv_inceleme: "CV İnceleme",
  telefon: "Telefon",
  ik_mulakat: "İK Mülakat",
  teknik: "Teknik",
  yonetici_mulakat: "Yönetici",
  referans: "Referans",
  teklif: "Teklif",
  ise_alindi: "İşe Alındı",
  elendi: "Elendi",
  geri_cekildi: "Geri Çekildi",
};

const stagesPipeline: CandidateStage[] = ["yeni","cv_inceleme","ik_mulakat","teknik","yonetici_mulakat","teklif","ise_alindi"];

export function RecruitmentPage() {
  const reqColumns: Column<JobRequisition>[] = [
    { key: "code", header: "Talep", cell: (r) => <span className="font-mono text-xs">{r.code}</span> },
    { key: "title", header: "Pozisyon", sortable: true, sortKey: (r) => r.title, cell: (r) => <div><div className="text-sm font-medium">{r.title}</div><div className="text-xs text-muted-foreground">{r.departmentName}</div></div> },
    { key: "headcount", header: "Hedef / Dolu", cell: (r) => <span className="text-sm tabular-nums">{r.filledCount} / {r.headcount}</span> },
    { key: "priority", header: "Öncelik", cell: (r) => <Badge variant={r.priority === "kritik" ? "danger" : r.priority === "yuksek" ? "warning" : "muted"} size="sm">{r.priority}</Badge> },
    { key: "manager", header: "Yönetici", cell: (r) => <span className="text-sm">{r.hiringManagerName}</span> },
    { key: "status", header: "Durum", cell: (r) => <StatusBadge status={r.status} /> },
    { key: "openedAt", header: "Açılış", cell: (r) => <span className="text-xs text-muted-foreground">{formatDateTR(r.openedAt)}</span> },
  ];

  const candColumns: Column<Candidate>[] = [
    { key: "name", header: "Aday", cell: (r) => <div className="flex items-center gap-2.5"><Avatar name={r.fullName} size="sm" /><div><div className="text-sm font-medium">{r.fullName}</div><div className="text-xs text-muted-foreground">{r.city} · {r.experienceYears} yıl deneyim</div></div></div> },
    { key: "appliedFor", header: "Pozisyon", cell: (r) => <span className="text-sm">{r.appliedForTitle}</span> },
    { key: "score", header: "CV Skoru", align: "right", sortable: true, sortKey: (r) => r.cvScore, cell: (r) => (
      <div className="flex items-center gap-2 justify-end">
        <Progress value={r.cvScore} className="w-16" variant={r.cvScore >= 80 ? "success" : r.cvScore >= 60 ? "default" : "warning"} />
        <span className="text-sm tabular-nums font-semibold w-8">{r.cvScore}</span>
      </div>
    ) },
    { key: "stage", header: "Aşama", cell: (r) => <Badge variant="outline" size="sm">{stageLabels[r.stage]}</Badge> },
    { key: "source", header: "Kaynak", cell: (r) => <span className="text-xs text-muted-foreground">{r.source.replace("_"," ")}</span> },
    { key: "applied", header: "Başvuru", cell: (r) => <span className="text-xs text-muted-foreground">{formatDateTR(r.appliedAt)}</span> },
    { key: "actions", header: "", align: "right", cell: () => (
      <div className="flex gap-1 justify-end">
        <Button variant="ghost" size="icon-sm"><Eye className="h-4 w-4" /></Button>
        <Button variant="ghost" size="icon-sm"><Mail className="h-4 w-4" /></Button>
      </div>
    ) },
  ];

  const candByStage = (s: CandidateStage) => candidates.filter((c) => c.stage === s);
  const totalOpen = jobRequisitions.filter((r) => r.status === "acik").length;
  const totalCandidates = candidates.length;
  const avgScore = Math.round(candidates.reduce((sum, c) => sum + c.cvScore, 0) / candidates.length);

  return (
    <div>
      <PageHeader
        title="İşe Alım & ATS"
        description="Pozisyon talepleri, aday havuzu ve mülakat süreçleri."
        breadcrumbs={[{ label: "İK", to: "/hr" }, { label: "İşe Alım" }]}
        actions={
          <>
            <Button variant="outline" size="sm"><UserPlus className="h-4 w-4" /> Aday Ekle</Button>
            <Button size="sm"><Plus className="h-4 w-4" /> Yeni Talep</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <KpiCard label="Açık Talep" value={totalOpen} variant="primary" />
        <KpiCard label="Toplam Aday" value={totalCandidates} variant="info" />
        <KpiCard label="Ortalama CV Skoru" value={avgScore} icon={<Sparkles className="h-4 w-4" />} variant="success" hint="AI değerlendirme" />
        <KpiCard label="İşe Alınan (Bu Ay)" value={candidates.filter((c) => c.stage === "ise_alindi").length} variant="success" />
      </div>

      <Tabs defaultValue="pipeline">
        <TabsList>
          <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
          <TabsTrigger value="talep">Pozisyon Talepleri</TabsTrigger>
          <TabsTrigger value="aday">Aday Havuzu</TabsTrigger>
        </TabsList>

        <TabsContent value="pipeline">
          <Card>
            <CardHeader>
              <CardTitle>Aday Pipeline'ı</CardTitle>
              <CardDescription>Sürükle-bırak benzeri Kanban görünüm (mock)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2 overflow-x-auto">
                {stagesPipeline.map((s) => {
                  const list = candByStage(s);
                  return (
                    <div key={s} className="rounded-md border border-border bg-muted/30 p-2 flex flex-col gap-2 min-h-[200px]">
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{stageLabels[s]}</div>
                        <Badge variant="muted" size="sm">{list.length}</Badge>
                      </div>
                      <div className="space-y-1.5">
                        {list.slice(0, 6).map((c) => (
                          <div key={c.id} className="bg-card rounded-md border border-border/60 p-2 hover:shadow-card-hover cursor-grab transition-shadow">
                            <div className="flex items-center gap-2">
                              <Avatar name={c.fullName} size="sm" />
                              <div className="flex-1 min-w-0">
                                <div className="text-xs font-medium truncate">{c.fullName}</div>
                                <div className="text-[10px] text-muted-foreground truncate">{c.appliedForTitle}</div>
                              </div>
                            </div>
                            <div className="mt-1.5 flex items-center justify-between">
                              <div className="text-[10px] text-muted-foreground">{c.experienceYears}y dnym</div>
                              <Badge variant={c.cvScore >= 80 ? "success" : "muted"} size="sm">{c.cvScore}</Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="talep">
          <DataTable data={jobRequisitions} columns={reqColumns} rowKey={(r) => r.id} pagination={{ pageSize: 10 }} />
        </TabsContent>

        <TabsContent value="aday">
          <DataTable data={candidates} columns={candColumns} rowKey={(r) => r.id} pagination={{ pageSize: 12 }} initialSort={{ key: "score", dir: "desc" }} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
