import * as React from "react";
import { FileSearch, Plus, Sparkles, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { DataTable, type Column } from "@/components/shared/data-table";
import { KpiCard } from "@/components/shared/kpi-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { capas } from "@/data";
import type { CapaAction } from "@/types";
import { formatDateTR } from "@/lib/utils";

export function CapaPage() {
  const cols: Column<CapaAction>[] = [
    { key: "code", header: "Kod", cell: (r) => <span className="font-mono text-xs">{r.code}</span> },
    { key: "type", header: "Tip", cell: (r) => <Badge variant={r.type === "duzeltici" ? "warning" : "info"} size="sm">{r.type === "duzeltici" ? "DA" : "ÖA"}</Badge> },
    { key: "title", header: "Başlık", cell: (r) => <span className="text-sm">{r.title}</span> },
    { key: "owner", header: "Sahibi", cell: (r) => <div className="flex items-center gap-1.5"><Avatar name={r.ownerName} size="xs" /><span className="text-xs">{r.ownerName}</span></div> },
    { key: "due", header: "Termin", cell: (r) => {
      const days = (new Date(r.dueDate).getTime() - Date.now()) / 86400000;
      return <Badge variant={days < 0 ? "danger" : days < 7 ? "warning" : "muted"} size="sm">{formatDateTR(r.dueDate)}</Badge>;
    } },
    { key: "verified", header: "Etkinlik", cell: (r) => r.effectivenessVerified ? <Badge variant="success" size="sm">Doğrulandı</Badge> : <Badge variant="muted" size="sm">Bekliyor</Badge> },
    { key: "links", header: "İK Bağı", cell: (r) => (
      <div className="flex gap-1">
        {r.triggersTrainingId && <Badge variant="info" size="sm">Eğitim</Badge>}
        {r.triggersCompetencyReassessment && <Badge variant="warning" size="sm">Yetkinlik</Badge>}
      </div>
    ) },
    { key: "status", header: "Durum", cell: (r) => <StatusBadge status={r.status} /> },
  ];
  return (
    <div>
      <PageHeader
        title="CAPA — Düzeltici / Önleyici Aksiyon"
        description="Kök neden bazlı kalıcı çözüm planları ve etkinlik doğrulaması."
        breadcrumbs={[{ label: "Kalite", to: "/quality" }, { label: "CAPA" }]}
        actions={<Button size="sm"><Plus className="h-4 w-4" /> Yeni CAPA</Button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <KpiCard label="Toplam CAPA" value={capas.length} icon={<FileSearch className="h-4 w-4" />} variant="primary" />
        <KpiCard label="Açık" value={capas.filter((c) => c.status !== "kapali").length} variant="warning" />
        <KpiCard label="Geciken" value={capas.filter((c) => new Date(c.dueDate) < new Date() && c.status !== "kapali").length} variant="danger" />
        <KpiCard label="Etkinlik Doğrulandı" value={capas.filter((c) => c.effectivenessVerified).length} variant="success" />
      </div>
      <Card className="mb-4 border-info/30 bg-info/5">
        <CardContent className="pt-4">
          <div className="flex items-start gap-3">
            <Sparkles className="h-5 w-5 text-info mt-0.5" />
            <div className="text-sm">
              CAPA aksiyonlarına bağlı eğitim ataması veya yetkinlik yeniden değerlendirme ihtiyacı otomatik İK modülüne aktarılır.
              <Link to="/hr/training" className="ml-2 text-primary hover:underline inline-flex items-center gap-1">İlgili eğitimleri gör <ArrowRight className="h-3 w-3" /></Link>
            </div>
          </div>
        </CardContent>
      </Card>
      <DataTable data={capas} columns={cols} rowKey={(r) => r.id} pagination={{ pageSize: 10 }} />
    </div>
  );
}
