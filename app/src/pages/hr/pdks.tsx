import * as React from "react";
import { Clock, Download, Filter, AlertTriangle, ChevronLeft, ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { FilterBar } from "@/components/shared/filter-bar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { DataTable, type Column } from "@/components/shared/data-table";
import { KpiCard } from "@/components/shared/kpi-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { AreaChartCard, COLORS } from "@/components/charts/charts";
import { pdksRecords, employees } from "@/data";
import type { PdksDailyRecord } from "@/types";
import { formatDateTR } from "@/lib/utils";

function fmtMin(min: number) {
  if (min === 0) return "0";
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h}s ${m}dk` : `${m}dk`;
}

export function PdksPage() {
  const [date, setDate] = React.useState(new Date().toISOString().slice(0, 10));
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState("all");

  const records = React.useMemo(() => pdksRecords.filter((r) => r.date === date), [date]);
  const filtered = React.useMemo(() => {
    const q = search.trim().toLocaleLowerCase("tr");
    return records.filter((r) => {
      if (q && !r.employeeName.toLocaleLowerCase("tr").includes(q)) return false;
      if (status !== "all" && r.status !== status) return false;
      return true;
    });
  }, [records, search, status]);

  const totalDays = records.length;
  const presentDays = records.filter((r) => r.status === "tam_gun").length;
  const lateMinutes = records.reduce((sum, r) => sum + r.lateMinutes, 0);
  const overtime = records.reduce((sum, r) => sum + r.overtimeMinutes, 0);

  // Trend last 14 days
  const last14 = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    const ds = d.toISOString().slice(0, 10);
    const recs = pdksRecords.filter((r) => r.date === ds);
    return {
      day: d.toLocaleDateString("tr-TR", { day: "2-digit", month: "short" }),
      mevcut: recs.filter((r) => r.status === "tam_gun").length,
      devamsiz: recs.filter((r) => r.status === "devamsiz" || r.status === "raporlu").length,
    };
  });

  const columns: Column<PdksDailyRecord>[] = [
    {
      key: "emp", header: "Personel", sortable: true, sortKey: (r) => r.employeeName,
      cell: (r) => <div className="flex items-center gap-2"><Avatar name={r.employeeName} size="sm" /><span className="text-sm font-medium">{r.employeeName}</span></div>,
    },
    { key: "shift", header: "Vardiya", cell: (r) => <Badge variant="outline" size="sm">{r.shiftCode ?? "—"}</Badge> },
    { key: "in", header: "Giriş", cell: (r) => <span className="font-mono text-sm">{r.firstIn ?? "—"}</span> },
    { key: "out", header: "Çıkış", cell: (r) => <span className="font-mono text-sm">{r.lastOut ?? "—"}</span> },
    { key: "total", header: "PDKS Süresi", align: "right", cell: (r) => <span className="text-sm tabular-nums">{fmtMin(r.totalMinutes)}</span> },
    { key: "prod", header: "Üretim Süresi", align: "right", cell: (r) => <span className="text-sm tabular-nums text-muted-foreground">{fmtMin(r.productiveMinutes)}</span> },
    { key: "late", header: "Gecikme", align: "right", cell: (r) => r.lateMinutes > 0 ? <span className="text-sm tabular-nums text-warning-foreground">{r.lateMinutes}dk</span> : <span className="text-muted-foreground text-xs">—</span> },
    { key: "ot", header: "Fazla Mesai", align: "right", cell: (r) => r.overtimeMinutes > 0 ? <span className="text-sm tabular-nums text-info">{fmtMin(r.overtimeMinutes)}</span> : <span className="text-muted-foreground text-xs">—</span> },
    { key: "status", header: "Durum", cell: (r) => <StatusBadge status={r.status === "tam_gun" ? "tamamlandi" : r.status} label={r.status === "tam_gun" ? "Tam Gün" : undefined} /> },
  ];

  return (
    <div>
      <PageHeader
        title="PDKS — Personel Devam Kontrol"
        description="Günlük giriş-çıkış kayıtları, gecikme analizi ve üretim süresi karşılaştırması."
        breadcrumbs={[{ label: "İK", to: "/hr" }, { label: "PDKS" }]}
        actions={
          <>
            <Button variant="outline" size="sm"><Download className="h-4 w-4" /> Aktar</Button>
            <Button size="sm">Manuel Giriş</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <KpiCard label="Toplam Kayıt" value={totalDays} icon={<Clock className="h-4 w-4" />} variant="primary" />
        <KpiCard label="Tam Devam" value={presentDays} hint={`${Math.round((presentDays / Math.max(1, totalDays)) * 100)}%`} variant="success" />
        <KpiCard label="Gecikme" value={`${lateMinutes}dk`} icon={<AlertTriangle className="h-4 w-4" />} variant="warning" hint="Toplam dakika" />
        <KpiCard label="Fazla Mesai" value={fmtMin(overtime)} variant="info" hint="Bugün toplamı" />
      </div>

      <Card className="mb-5">
        <CardHeader>
          <CardTitle>Devam Trendi</CardTitle>
          <CardDescription>Son 14 gün</CardDescription>
        </CardHeader>
        <CardContent>
          <AreaChartCard
            data={last14}
            xKey="day"
            series={[
              { key: "mevcut", name: "Mevcut", color: COLORS.success },
              { key: "devamsiz", name: "Devamsız/Raporlu", color: COLORS.warning },
            ]}
            height={220}
          />
        </CardContent>
      </Card>

      <Tabs defaultValue="liste">
        <TabsList>
          <TabsTrigger value="liste">Günlük Liste</TabsTrigger>
          <TabsTrigger value="anomali">Anomali Tespit</TabsTrigger>
        </TabsList>

        <TabsContent value="liste">
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <div className="flex items-center gap-1">
              <Button variant="outline" size="icon-sm" onClick={() => {
                const d = new Date(date); d.setDate(d.getDate() - 1);
                setDate(d.toISOString().slice(0, 10));
              }}><ChevronLeft className="h-4 w-4" /></Button>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-9 rounded-md border border-input bg-card px-3 text-sm shadow-sm"
              />
              <Button variant="outline" size="icon-sm" onClick={() => {
                const d = new Date(date); d.setDate(d.getDate() + 1);
                setDate(d.toISOString().slice(0, 10));
              }}><ChevronRight className="h-4 w-4" /></Button>
              <Button variant="outline" size="sm" onClick={() => setDate(new Date().toISOString().slice(0, 10))}>Bugün</Button>
            </div>
            <FilterBar
              className="flex-1 mb-0"
              search={{ value: search, onChange: setSearch, placeholder: "Personel ara..." }}
              rightSlot={
                <Select value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="all">Tüm Durumlar</option>
                  <option value="tam_gun">Tam Gün</option>
                  <option value="raporlu">Raporlu</option>
                  <option value="devamsiz">Devamsız</option>
                  <option value="izinli">İzinli</option>
                </Select>
              }
            />
          </div>
          <DataTable data={filtered} columns={columns} rowKey={(r) => r.id} pagination={{ pageSize: 15 }} />
        </TabsContent>

        <TabsContent value="anomali">
          <Card>
            <CardHeader>
              <CardTitle>Tespit Edilen Anomaliler</CardTitle>
              <CardDescription>Son 7 günde 15dk+ gecikme yapan personeller</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {pdksRecords.filter((r) => r.lateMinutes > 15).slice(0, 20).map((r) => (
                  <div key={r.id} className="flex items-center gap-3 p-3 rounded-md border border-border/60">
                    <Avatar name={r.employeeName} size="sm" />
                    <div className="flex-1">
                      <div className="font-medium text-sm">{r.employeeName}</div>
                      <div className="text-xs text-muted-foreground">{formatDateTR(r.date)} · Beklenen {r.expectedStart}, geldi {r.firstIn}</div>
                    </div>
                    <Badge variant="warning">{r.lateMinutes} dk geç</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
