import * as React from "react";
import { CheckCircle2, Plus, Filter } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { FilterBar } from "@/components/shared/filter-bar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { DataTable, type Column } from "@/components/shared/data-table";
import { KpiCard } from "@/components/shared/kpi-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { inspections } from "@/data";
import type { QualityInspection } from "@/types";
import { formatDateTR } from "@/lib/utils";

const stageLabels = { giris: "IQC", surec: "IPQC", son: "OQC", denetim: "Denetim" };
const stageColors = { giris: "info", surec: "primary", son: "success", denetim: "muted" };

export function InspectionsPage() {
  const [search, setSearch] = React.useState("");
  const [stage, setStage] = React.useState("all");
  const [result, setResult] = React.useState("all");

  const filtered = inspections.filter((i) => {
    if (search && !`${i.code} ${i.productName} ${i.inspectorName}`.toLocaleLowerCase("tr").includes(search.toLocaleLowerCase("tr"))) return false;
    if (stage !== "all" && i.stage !== stage) return false;
    if (result !== "all" && i.result !== result) return false;
    return true;
  });

  const cols: Column<QualityInspection>[] = [
    { key: "code", header: "Kod", cell: (r) => <span className="font-mono text-xs">{r.code}</span> },
    { key: "stage", header: "Aşama", cell: (r) => <Badge variant={stageColors[r.stage] as any} size="sm">{stageLabels[r.stage]}</Badge> },
    { key: "date", header: "Tarih", sortable: true, sortKey: (r) => new Date(r.date).getTime(), cell: (r) => <span className="text-sm">{formatDateTR(r.date)}</span> },
    { key: "product", header: "Ürün", cell: (r) => <div><div className="text-sm font-medium">{r.productName}</div><div className="text-[11px] text-muted-foreground">{r.productCode}{r.batchNo && ` · ${r.batchNo}`}</div></div> },
    { key: "supplier", header: "Tedarikçi", cell: (r) => r.supplierName ?? <span className="text-muted-foreground text-xs">—</span> },
    { key: "inspector", header: "Kalitecı", cell: (r) => <div className="flex items-center gap-1.5"><Avatar name={r.inspectorName} size="xs" /><span className="text-xs">{r.inspectorName}</span></div> },
    { key: "sample", header: "Numune / Hata", align: "right", cell: (r) => <span className="text-sm tabular-nums">{r.defectCount}/{r.sampleSize}</span> },
    { key: "result", header: "Sonuç", cell: (r) => <StatusBadge status={r.result} /> },
  ];

  return (
    <div>
      <PageHeader
        title="Kalite Kontroller"
        description="Giriş (IQC), süreç (IPQC), son (OQC) ve denetim kontrolleri."
        breadcrumbs={[{ label: "Kalite", to: "/quality" }, { label: "Kontroller" }]}
        actions={<Button size="sm"><Plus className="h-4 w-4" /> Yeni Kontrol</Button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <KpiCard label="Toplam" value={inspections.length} icon={<CheckCircle2 className="h-4 w-4" />} variant="primary" />
        <KpiCard label="Uygun" value={inspections.filter((i) => i.result === "uygun").length} variant="success" />
        <KpiCard label="Şartlı" value={inspections.filter((i) => i.result === "sartli").length} variant="warning" />
        <KpiCard label="Uygunsuz" value={inspections.filter((i) => i.result === "uygun_degil").length} variant="danger" />
      </div>

      <Tabs defaultValue="tum">
        <TabsList>
          <TabsTrigger value="tum">Tümü</TabsTrigger>
          <TabsTrigger value="iqc">IQC</TabsTrigger>
          <TabsTrigger value="ipqc">IPQC</TabsTrigger>
          <TabsTrigger value="oqc">OQC</TabsTrigger>
        </TabsList>
        <TabsContent value="tum">
          <FilterBar search={{ value: search, onChange: setSearch, placeholder: "Kod, ürün veya kalitecı..." }} />
          <div className="grid grid-cols-2 gap-2 mb-3">
            <Select value={stage} onChange={(e) => setStage(e.target.value)}>
              <option value="all">Tüm Aşamalar</option>
              <option value="giris">IQC (Giriş)</option>
              <option value="surec">IPQC (Süreç)</option>
              <option value="son">OQC (Son)</option>
              <option value="denetim">Denetim</option>
            </Select>
            <Select value={result} onChange={(e) => setResult(e.target.value)}>
              <option value="all">Tüm Sonuçlar</option>
              <option value="uygun">Uygun</option>
              <option value="sartli">Şartlı</option>
              <option value="uygun_degil">Uygun Değil</option>
            </Select>
          </div>
          <DataTable data={filtered} columns={cols} rowKey={(r) => r.id} pagination={{ pageSize: 12 }} initialSort={{ key: "date", dir: "desc" }} />
        </TabsContent>
        <TabsContent value="iqc"><DataTable data={inspections.filter((i) => i.stage === "giris")} columns={cols} rowKey={(r) => r.id} pagination={{ pageSize: 12 }} /></TabsContent>
        <TabsContent value="ipqc"><DataTable data={inspections.filter((i) => i.stage === "surec")} columns={cols} rowKey={(r) => r.id} pagination={{ pageSize: 12 }} /></TabsContent>
        <TabsContent value="oqc"><DataTable data={inspections.filter((i) => i.stage === "son")} columns={cols} rowKey={(r) => r.id} pagination={{ pageSize: 12 }} /></TabsContent>
      </Tabs>
    </div>
  );
}
