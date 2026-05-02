import * as React from "react";
import { Link } from "react-router-dom";
import { User, Plane, FileText, GraduationCap, Bell, Calendar, Wallet, Download } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { useAuthStore } from "@/store/auth";
import { employees, leaveRequests, leaveBalances, payrollItems, trainingRecords } from "@/data";
import { formatDateTR, formatTRY, tenureFromDate } from "@/lib/utils";
import { StatusBadge } from "@/components/shared/status-badge";

export function SelfServicePage() {
  // Demo: pretend the logged in user is the first employee
  const me = employees[0]!;
  const myLeaves = leaveRequests.filter((l) => l.employeeId === me.id);
  const myBalance = leaveBalances.find((b) => b.employeeId === me.id);
  const myPayrolls = payrollItems.filter((p) => p.employeeId === me.id);
  const myTrainings = trainingRecords.filter((t) => t.employeeId === me.id);

  const announcements = [
    { title: "2026 Yıllık İzin Hakkı", message: "Tüm personel için 2026 yılı izin hakları tanımlanmıştır.", date: "2 gün önce", type: "info" },
    { title: "İSG Eğitim Hatırlatma", message: "Yıllık zorunlu İSG eğitimi 15 Mayıs'ta yapılacaktır.", date: "5 gün önce", type: "warning" },
    { title: "Yeni Performans Süreci", message: "2026-Q2 performans değerlendirme süreci başladı.", date: "1 hafta önce", type: "success" },
  ];

  return (
    <div>
      <PageHeader
        title="Self-Servis Portalım"
        description="İzin, bordro, eğitim ve duyurularınız tek ekranda."
        breadcrumbs={[{ label: "İK", to: "/hr" }, { label: "Self-Servis" }]}
      />

      {/* Hero */}
      <Card className="mb-5">
        <CardContent className="pt-5">
          <div className="flex items-center gap-4">
            <Avatar name={me.fullName} size="xl" />
            <div className="flex-1">
              <h2 className="text-xl font-semibold">{me.fullName}</h2>
              <div className="text-sm text-muted-foreground">{me.positionTitle} · {me.departmentName}</div>
              <div className="text-xs text-muted-foreground mt-1">Sicil #{me.registryNo} · {tenureFromDate(me.startDate)} kıdem</div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-semibold tabular-nums">{myBalance?.yillikKalan ?? 0}</div>
              <div className="text-xs text-muted-foreground">Kalan İzin Günü</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick actions */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-5">
        {[
          { icon: <Plane className="h-5 w-5" />, label: "İzin Talep Et", color: "bg-info/10 text-info" },
          { icon: <FileText className="h-5 w-5" />, label: "Bordromu İndir", color: "bg-success/10 text-success" },
          { icon: <Calendar className="h-5 w-5" />, label: "Vardiyam", color: "bg-warning/15 text-warning-foreground" },
          { icon: <GraduationCap className="h-5 w-5" />, label: "Eğitimlerim", color: "bg-primary/10 text-primary" },
          { icon: <FileText className="h-5 w-5" />, label: "Belgelerim", color: "bg-muted text-muted-foreground" },
        ].map((q) => (
          <button key={q.label} className="rounded-lg border border-border bg-card hover:shadow-card-hover hover:border-primary transition-all p-4 text-left flex flex-col items-start gap-2">
            <div className={`h-10 w-10 rounded-md ${q.color} flex items-center justify-center`}>{q.icon}</div>
            <div className="text-sm font-medium">{q.label}</div>
          </button>
        ))}
      </div>

      <Tabs defaultValue="izin">
        <TabsList>
          <TabsTrigger value="izin">İzinlerim</TabsTrigger>
          <TabsTrigger value="bordro">Bordrolarım</TabsTrigger>
          <TabsTrigger value="egitim">Eğitimlerim</TabsTrigger>
          <TabsTrigger value="duyuru">Duyurular</TabsTrigger>
        </TabsList>

        <TabsContent value="izin">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>İzin Talepleri</CardTitle>
                <Button size="sm"><Plane className="h-4 w-4" /> Yeni Talep</Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {myLeaves.map((l) => (
                <div key={l.id} className="flex items-center gap-3 p-3 rounded-md border border-border/60">
                  <div className="h-9 w-9 rounded-md bg-info/10 text-info flex items-center justify-center"><Calendar className="h-4 w-4" /></div>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{l.type === "yillik" ? "Yıllık İzin" : l.type} · {l.totalDays} gün</div>
                    <div className="text-xs text-muted-foreground">{formatDateTR(l.startDate)} → {formatDateTR(l.endDate)}</div>
                  </div>
                  <StatusBadge status={l.status} />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bordro">
          <Card>
            <CardHeader><CardTitle>Bordro Geçmişim</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {myPayrolls.map((p) => (
                <div key={p.id} className="flex items-center gap-3 p-3 rounded-md border border-border/60">
                  <div className="h-9 w-9 rounded-md bg-success/10 text-success flex items-center justify-center"><Wallet className="h-4 w-4" /></div>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{p.period}</div>
                    <div className="text-xs text-muted-foreground">{p.workedDays} gün · {p.overtimeHours}s mesai</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold tabular-nums">{formatTRY(p.netTotal)}</div>
                    <div className="text-[11px] text-muted-foreground">net</div>
                  </div>
                  <Button variant="ghost" size="icon-sm"><Download className="h-4 w-4" /></Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="egitim">
          <Card>
            <CardHeader><CardTitle>Eğitim Kayıtlarım</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {myTrainings.map((t) => (
                <div key={t.id} className="flex items-center gap-3 p-3 rounded-md border border-border/60">
                  <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center"><GraduationCap className="h-4 w-4" /></div>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{t.programTitle}</div>
                    <div className="text-xs text-muted-foreground">{t.completedAt ? formatDateTR(t.completedAt) : "Devam ediyor"}{t.score && ` · ${t.score}/100`}</div>
                  </div>
                  <StatusBadge status={t.status} />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="duyuru">
          <Card>
            <CardHeader><CardTitle>Şirket Duyuruları</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {announcements.map((a, i) => (
                <div key={i} className="p-3 rounded-md border border-border/60">
                  <div className="flex items-center justify-between mb-1">
                    <div className="font-semibold text-sm">{a.title}</div>
                    <span className="text-xs text-muted-foreground">{a.date}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{a.message}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
