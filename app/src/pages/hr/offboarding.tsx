import * as React from "react";
import { LogOut, CheckCircle2, FileText, Plus } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { DataTable, type Column } from "@/components/shared/data-table";
import { KpiCard } from "@/components/shared/kpi-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { offboardingCases } from "@/data";
import type { OffboardingCase } from "@/types";
import { formatDateTR } from "@/lib/utils";

const reasonLabels: Record<string, string> = {
  istifa: "İstifa", isveren: "İşveren Çıkışı", emeklilik: "Emeklilik", anlasarak: "Karşılıklı", vefat: "Vefat", diger: "Diğer",
};

export function OffboardingPage() {
  const cols: Column<OffboardingCase>[] = [
    { key: "emp", header: "Personel", cell: (r) => <div className="flex items-center gap-2"><Avatar name={r.employeeName} size="sm" /><span className="text-sm font-medium">{r.employeeName}</span></div> },
    { key: "reason", header: "Sebep", cell: (r) => <Badge variant="outline" size="sm">{reasonLabels[r.reason]}</Badge> },
    { key: "init", header: "Başlatıldı", cell: (r) => <span className="text-xs">{formatDateTR(r.initiatedAt)}</span> },
    { key: "last", header: "Son Çalışma", cell: (r) => <span className="text-sm">{formatDateTR(r.lastDay)}</span> },
    { key: "exit", header: "Exit Mülakat", cell: (r) => r.exitInterviewDone ? <Badge variant="success" size="sm">{r.exitInterviewScore}/100</Badge> : <Badge variant="warning" size="sm">Bekliyor</Badge> },
    { key: "ckl", header: "İlerleme", cell: (r) => (
      <div className="flex items-center gap-2"><Progress value={r.checklistProgress} className="w-20" variant={r.checklistProgress >= 90 ? "success" : "default"} /><span className="text-xs tabular-nums">{r.checklistProgress}%</span></div>
    ) },
    { key: "status", header: "Durum", cell: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div>
      <PageHeader
        title="Çıkış Yönetimi"
        description="İstifa, anlaşma ve emeklilik süreçleri, exit mülakat, zimmet iadesi, ibraname."
        breadcrumbs={[{ label: "İK", to: "/hr" }, { label: "Çıkış Yönetimi" }]}
        actions={<Button size="sm"><Plus className="h-4 w-4" /> Çıkış Süreci Başlat</Button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <KpiCard label="Aktif Süreç" value={offboardingCases.filter((c) => c.status === "devam").length} icon={<LogOut className="h-4 w-4" />} variant="warning" />
        <KpiCard label="Tamamlanan (Bu Yıl)" value={offboardingCases.filter((c) => c.status === "tamamlandi").length} icon={<CheckCircle2 className="h-4 w-4" />} variant="success" />
        <KpiCard label="Exit Mülakat Tamamlama" value={`%${Math.round(offboardingCases.filter((c) => c.exitInterviewDone).length / Math.max(1, offboardingCases.length) * 100)}`} variant="info" />
        <KpiCard label="Ortalama Memnuniyet" value={Math.round(offboardingCases.filter((c) => c.exitInterviewScore).reduce((s, c) => s + (c.exitInterviewScore ?? 0), 0) / Math.max(1, offboardingCases.filter((c) => c.exitInterviewScore).length))} icon={<FileText className="h-4 w-4" />} variant="primary" />
      </div>
      <DataTable data={offboardingCases} columns={cols} rowKey={(r) => r.id} />
    </div>
  );
}
