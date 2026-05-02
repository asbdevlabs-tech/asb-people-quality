import * as React from "react";
import { ShieldAlert, AlertTriangle, HardHat, FileText, Plus } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { DataTable, type Column } from "@/components/shared/data-table";
import { KpiCard } from "@/components/shared/kpi-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { ohsIncidents, riskAssessments, ppeIssuances } from "@/data";
import type { OhsIncident, RiskAssessment, PpeIssuance } from "@/types";
import { formatDateTR } from "@/lib/utils";

export function OhsPage() {
  const incCols: Column<OhsIncident>[] = [
    { key: "code", header: "Kod", cell: (r) => <span className="font-mono text-xs">{r.code}</span> },
    { key: "date", header: "Tarih", cell: (r) => <span className="text-sm">{formatDateTR(r.date)}</span> },
    { key: "type", header: "Tür", cell: (r) => <Badge variant="outline" size="sm">{r.type === "is_kazasi" ? "İş Kazası" : r.type === "ramak_kala" ? "Ramak Kala" : r.type === "meslek_hastaligi" ? "Meslek Hastalığı" : "Uygunsuzluk"}</Badge> },
    { key: "loc", header: "Yer", cell: (r) => <span className="text-sm">{r.location}</span> },
    { key: "emp", header: "İlgili Personel", cell: (r) => r.employeeName ? <div className="flex items-center gap-2"><Avatar name={r.employeeName} size="sm" /><span className="text-sm">{r.employeeName}</span></div> : "—" },
    { key: "sev", header: "Şiddet", cell: (r) => <StatusBadge status={r.severity} /> },
    { key: "lost", header: "İş Günü", align: "right", cell: (r) => <span className="text-sm tabular-nums">{r.daysOfWorkLost ?? 0}</span> },
    { key: "status", header: "Durum", cell: (r) => <StatusBadge status={r.status} /> },
  ];

  const raCols: Column<RiskAssessment>[] = [
    { key: "area", header: "Alan", cell: (r) => <span className="text-sm font-medium">{r.area}</span> },
    { key: "haz", header: "Tehlike", cell: (r) => <span className="text-sm">{r.hazard}</span> },
    { key: "lvl", header: "Risk", cell: (r) => <StatusBadge status={r.riskLevel} /> },
    { key: "score", header: "P × E", cell: (r) => <span className="text-sm tabular-nums">{r.probability} × {r.impact} = {r.probability * r.impact}</span> },
    { key: "ctrl", header: "Önlemler", cell: (r) => <div className="flex flex-wrap gap-1">{r.controls.map((c, i) => <Badge key={i} variant="muted" size="sm">{c}</Badge>)}</div> },
    { key: "rev", header: "Gözden Geçirme", cell: (r) => <span className="text-sm">{formatDateTR(r.reviewDate)}</span> },
  ];

  const ppeCols: Column<PpeIssuance>[] = [
    { key: "emp", header: "Personel", cell: (r) => <div className="flex items-center gap-2"><Avatar name={r.employeeName} size="sm" /><span className="text-sm">{r.employeeName}</span></div> },
    { key: "ppe", header: "KKD", cell: (r) => <span className="text-sm">{r.ppeType}</span> },
    { key: "issued", header: "Verilme", cell: (r) => <span className="text-xs text-muted-foreground">{formatDateTR(r.issuedAt)}</span> },
    { key: "next", header: "Sonraki Yenileme", cell: (r) => r.nextRenewalAt ? <span className="text-xs">{formatDateTR(r.nextRenewalAt)}</span> : "—" },
    { key: "signed", header: "İmza", cell: (r) => <Badge variant={r.signed ? "success" : "warning"} size="sm">{r.signed ? "Tamam" : "Bekliyor"}</Badge> },
  ];

  return (
    <div>
      <PageHeader
        title="İş Sağlığı & Güvenliği"
        description="Risk analizleri, kaza kayıtları, KKD zimmetleri ve periyodik muayeneler."
        breadcrumbs={[{ label: "İK", to: "/hr" }, { label: "İSG" }]}
        actions={<Button size="sm"><Plus className="h-4 w-4" /> Olay Bildir</Button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <KpiCard label="Açık İSG Olayı" value={ohsIncidents.filter((i) => i.status === "acik" || i.status === "incelemede").length} icon={<AlertTriangle className="h-4 w-4" />} variant="danger" />
        <KpiCard label="Toplam Olay (Bu Yıl)" value={ohsIncidents.length} variant="warning" />
        <KpiCard label="Kazasız Gün" value={42} icon={<ShieldAlert className="h-4 w-4" />} variant="success" />
        <KpiCard label="KKD Zimmet" value={ppeIssuances.length} icon={<HardHat className="h-4 w-4" />} variant="info" />
      </div>

      <Tabs defaultValue="kazalar">
        <TabsList>
          <TabsTrigger value="kazalar">Kazalar / Olaylar</TabsTrigger>
          <TabsTrigger value="risk">Risk Analizi</TabsTrigger>
          <TabsTrigger value="kkd">KKD Zimmet</TabsTrigger>
          <TabsTrigger value="periyodik">Periyodik Muayene</TabsTrigger>
        </TabsList>
        <TabsContent value="kazalar">
          <DataTable data={ohsIncidents} columns={incCols} rowKey={(r) => r.id} pagination={{ pageSize: 10 }} initialSort={{ key: "date", dir: "desc" }} />
        </TabsContent>
        <TabsContent value="risk">
          <DataTable data={riskAssessments} columns={raCols} rowKey={(r) => r.id} />
        </TabsContent>
        <TabsContent value="kkd">
          <DataTable data={ppeIssuances} columns={ppeCols} rowKey={(r) => r.id} pagination={{ pageSize: 12 }} />
        </TabsContent>
        <TabsContent value="periyodik">
          <Card>
            <CardHeader><CardTitle>Periyodik Muayene Takibi</CardTitle><CardDescription>Yaklaşan muayene ve sertifika tarihleri</CardDescription></CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground py-4">Sağlık raporu, işyeri hekimi muayene ve İSG eğitim sertifika geçerlilikleri burada toplanır.</div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
