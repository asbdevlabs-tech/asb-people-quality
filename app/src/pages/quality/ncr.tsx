import * as React from "react";
import { AlertTriangle, Plus, Sparkles, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/shared/page-header";
import { FilterBar } from "@/components/shared/filter-bar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { DataTable, type Column } from "@/components/shared/data-table";
import { KpiCard } from "@/components/shared/kpi-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { ncrs, employees } from "@/data";
import type { NonConformanceReport } from "@/types";
import { formatDateTR, formatTRY } from "@/lib/utils";

export function NcrPage() {
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState("all");
  const [severity, setSeverity] = React.useState("all");
  const [source, setSource] = React.useState("all");

  const filtered = ncrs.filter((n) => {
    if (search && !`${n.code} ${n.productName} ${n.defectType}`.toLocaleLowerCase("tr").includes(search.toLocaleLowerCase("tr"))) return false;
    if (status !== "all" && n.status !== status) return false;
    if (severity !== "all" && n.severity !== severity) return false;
    if (source !== "all" && n.source !== source) return false;
    return true;
  });

  const cols: Column<NonConformanceReport>[] = [
    { key: "code", header: "Kod", cell: (r) => <span className="font-mono text-xs">{r.code}</span> },
    { key: "date", header: "Tarih", sortable: true, sortKey: (r) => new Date(r.date).getTime(), cell: (r) => <span className="text-sm">{formatDateTR(r.date)}</span> },
    { key: "source", header: "Kaynak", cell: (r) => <Badge variant="outline" size="sm">{r.source.toUpperCase()}</Badge> },
    { key: "product", header: "Ürün / Hata", cell: (r) => <div><div className="text-sm font-medium">{r.productName}</div><div className="text-xs text-muted-foreground">{r.defectType} · {r.quantity} adet</div></div> },
    { key: "responsible", header: "Sorumlu", cell: (r) => r.responsibleEmployeeName ? (
      <div className="flex items-center gap-1.5">
        <Avatar name={r.responsibleEmployeeName} size="xs" />
        <Link to={`/hr/employees/${r.responsibleEmployeeId}`} className="text-xs hover:text-primary">{r.responsibleEmployeeName}</Link>
      </div>
    ) : r.supplierName ? <span className="text-xs text-muted-foreground">{r.supplierName}</span> : "—" },
    { key: "sev", header: "Şiddet", cell: (r) => <StatusBadge status={r.severity} /> },
    { key: "status", header: "Durum", cell: (r) => <StatusBadge status={r.status} /> },
    { key: "cost", header: "Maliyet", align: "right", cell: (r) => r.cost ? <span className="text-sm tabular-nums">{formatTRY(r.cost)}</span> : "—" },
    { key: "links", header: "İK Bağı", cell: (r) => (
      <div className="flex gap-1">
        {r.triggersTrainingId && <Badge variant="info" size="sm">Eğitim</Badge>}
        {r.competencyGapNoted && <Badge variant="warning" size="sm">Yetkinlik</Badge>}
        {r.capaId && <Badge variant="default" size="sm">CAPA</Badge>}
      </div>
    ) },
  ];

  const linkedToEmp = ncrs.filter((n) => n.responsibleEmployeeId).length;
  const triggeredTraining = ncrs.filter((n) => n.triggersTrainingId).length;
  const totalCost = ncrs.reduce((s, n) => s + (n.cost ?? 0), 0);

  return (
    <div>
      <PageHeader
        title="Uygunsuzluk Raporları (NCR)"
        description="Hata kayıtları, kök neden bağlantıları ve İK ile entegre aksiyonlar."
        breadcrumbs={[{ label: "Kalite", to: "/quality" }, { label: "NCR" }]}
        actions={<Button size="sm"><Plus className="h-4 w-4" /> Yeni NCR</Button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <KpiCard label="Toplam NCR" value={ncrs.length} icon={<AlertTriangle className="h-4 w-4" />} variant="warning" />
        <KpiCard label="Açık NCR" value={ncrs.filter((n) => n.status !== "kapali").length} variant="danger" />
        <KpiCard label="Personel Kaynaklı" value={linkedToEmp} variant="info" hint="Üretim hatası" />
        <KpiCard label="Toplam Hata Maliyeti" value={formatTRY(totalCost)} variant="primary" />
      </div>

      <Card className="mb-4 border-info/30 bg-info/5">
        <CardContent className="pt-4">
          <div className="flex items-start gap-3">
            <Sparkles className="h-5 w-5 text-info mt-0.5" />
            <div>
              <div className="font-semibold text-sm">İK ile entegre çıkarım</div>
              <p className="text-sm text-muted-foreground mt-1">
                Bu modülde tespit edilen NCR kayıtları sorumlu personelin <strong>yetkinlik matrisini</strong>, <strong>eğitim ihtiyacını</strong> ve <strong>performans KPI</strong>'sını otomatik etkiler.
                Kritik NCR'lar İSG modülüne de bildirilir. {triggeredTraining} NCR'dan eğitim aksiyonu tetiklenmiş.
              </p>
              <Link to="/hr/training" className="text-xs text-primary hover:underline inline-flex items-center gap-1 mt-2">
                Eğitim atamasına git <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>

      <FilterBar search={{ value: search, onChange: setSearch, placeholder: "Kod, ürün veya hata türü..." }} />
      <div className="grid grid-cols-3 gap-2 mb-3">
        <Select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">Tüm Durumlar</option>
          <option value="acildi">Açıldı</option>
          <option value="incelemede">İncelemede</option>
          <option value="karantinada">Karantinada</option>
          <option value="kapali">Kapalı</option>
        </Select>
        <Select value={severity} onChange={(e) => setSeverity(e.target.value)}>
          <option value="all">Tüm Şiddetler</option>
          <option value="dusuk">Düşük</option>
          <option value="orta">Orta</option>
          <option value="yuksek">Yüksek</option>
          <option value="kritik">Kritik</option>
        </Select>
        <Select value={source} onChange={(e) => setSource(e.target.value)}>
          <option value="all">Tüm Kaynaklar</option>
          <option value="iqc">IQC</option>
          <option value="ipqc">IPQC</option>
          <option value="oqc">OQC</option>
          <option value="saha">Saha</option>
          <option value="musteri">Müşteri</option>
          <option value="ic_denetim">İç Denetim</option>
        </Select>
      </div>
      <DataTable data={filtered} columns={cols} rowKey={(r) => r.id} pagination={{ pageSize: 12 }} initialSort={{ key: "date", dir: "desc" }} />
    </div>
  );
}
