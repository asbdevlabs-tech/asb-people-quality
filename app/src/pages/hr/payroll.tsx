import * as React from "react";
import { Wallet, Download, FileText, CheckCircle2, AlertTriangle, ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select } from "@/components/ui/select";
import { DataTable, type Column } from "@/components/shared/data-table";
import { KpiCard } from "@/components/shared/kpi-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { payrollItems, payrollRuns } from "@/data";
import type { PayrollItem } from "@/types";
import { formatTRY, formatDateTR } from "@/lib/utils";

export function PayrollPage() {
  const [period, setPeriod] = React.useState(payrollRuns[0]?.period ?? "");
  const items = payrollItems.filter((p) => p.period === period);
  const run = payrollRuns.find((r) => r.period === period);

  const columns: Column<PayrollItem>[] = [
    {
      key: "emp", header: "Personel", sortable: true, sortKey: (r) => r.employeeName,
      cell: (r) => <div className="flex items-center gap-2.5"><Avatar name={r.employeeName} size="sm" /><div><div className="text-sm font-medium">{r.employeeName}</div><div className="text-xs text-muted-foreground">{r.departmentName}</div></div></div>,
    },
    { key: "days", header: "Gün", align: "right", sortable: true, sortKey: (r) => r.workedDays, cell: (r) => <span className="text-sm tabular-nums">{r.workedDays}</span> },
    { key: "ot", header: "Mesai", align: "right", cell: (r) => <span className="text-sm tabular-nums">{r.overtimeHours}s</span> },
    { key: "gross", header: "Brüt", align: "right", sortable: true, sortKey: (r) => r.grossTotal, cell: (r) => <span className="text-sm tabular-nums">{formatTRY(r.grossTotal)}</span> },
    { key: "sgk", header: "SGK", align: "right", cell: (r) => <span className="text-sm tabular-nums text-muted-foreground">{formatTRY(-r.sgkPrim)}</span> },
    { key: "tax", header: "Vergi", align: "right", cell: (r) => <span className="text-sm tabular-nums text-muted-foreground">{formatTRY(-r.gelirVergisi)}</span> },
    { key: "net", header: "Net", align: "right", sortable: true, sortKey: (r) => r.netTotal, cell: (r) => <span className="text-sm tabular-nums font-semibold">{formatTRY(r.netTotal)}</span> },
    { key: "status", header: "Durum", cell: (r) => <StatusBadge status={r.status} /> },
    { key: "actions", header: "", align: "right", cell: () => <Button variant="ghost" size="icon-sm"><Download className="h-4 w-4" /></Button> },
  ];

  return (
    <div>
      <PageHeader
        title="Bordro & Tahakkuk"
        description="Maaş bileşenleri, kesintiler, banka ödeme dosyaları ve onay süreci."
        breadcrumbs={[{ label: "İK", to: "/hr" }, { label: "Bordro" }]}
        actions={
          <>
            <Select value={period} onChange={(e) => setPeriod(e.target.value)}>
              {payrollRuns.map((r) => <option key={r.period} value={r.period}>{r.period}</option>)}
            </Select>
            <Button variant="outline" size="sm"><FileText className="h-4 w-4" /> Banka Dosyası</Button>
            <Button size="sm"><CheckCircle2 className="h-4 w-4" /> Onayla</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <KpiCard label="Toplam Brüt" value={formatTRY(run?.totalGross ?? 0)} icon={<Wallet className="h-4 w-4" />} variant="primary" />
        <KpiCard label="Toplam Net" value={formatTRY(run?.totalNet ?? 0)} variant="success" />
        <KpiCard label="SGK + Vergi" value={formatTRY((run?.totalSgk ?? 0) + (run?.totalTax ?? 0))} variant="warning" />
        <KpiCard label="Çalışan Sayısı" value={run?.employeeCount ?? 0} variant="info" />
      </div>

      <Tabs defaultValue="bordro">
        <TabsList>
          <TabsTrigger value="bordro">Bordro Listesi</TabsTrigger>
          <TabsTrigger value="onay">Onay Akışı</TabsTrigger>
          <TabsTrigger value="ozet">Özet & Maliyet</TabsTrigger>
        </TabsList>

        <TabsContent value="bordro">
          <DataTable data={items} columns={columns} rowKey={(r) => r.id} pagination={{ pageSize: 15 }} />
        </TabsContent>
        <TabsContent value="onay">
          <Card>
            <CardHeader><CardTitle>Onay Süreci</CardTitle><CardDescription>İK → Yönetim → Ödeme</CardDescription></CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                {[
                  { name: "Hesaplama", done: true },
                  { name: "İK Onayı", done: run?.status === "ik_onayinda" ? false : true, current: run?.status === "ik_onayinda" },
                  { name: "Yönetim Onayı", done: run?.status === "odendi" || run?.status === "onaylandi" },
                  { name: "Ödeme", done: run?.status === "odendi" },
                ].map((step, i, arr) => (
                  <React.Fragment key={i}>
                    <div className="flex items-center gap-2">
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold ${
                        step.done ? "bg-success text-success-foreground" : step.current ? "bg-warning/20 text-warning-foreground border-2 border-warning" : "bg-muted text-muted-foreground border-2 border-border"
                      }`}>
                        {step.done ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
                      </div>
                      <span className="text-sm font-medium">{step.name}</span>
                    </div>
                    {i < arr.length - 1 && <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                  </React.Fragment>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="ozet">
          <Card>
            <CardHeader><CardTitle>Departman Bazlı Maliyet</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2">
                {Object.entries(items.reduce((acc, p) => { acc[p.departmentName] = (acc[p.departmentName] ?? 0) + p.grossTotal; return acc; }, {} as Record<string, number>))
                  .sort((a, b) => b[1] - a[1])
                  .map(([dep, val]) => (
                  <div key={dep} className="flex items-center justify-between p-3 rounded-md border border-border/60">
                    <span className="text-sm font-medium">{dep}</span>
                    <span className="text-sm font-semibold tabular-nums">{formatTRY(val)}</span>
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
