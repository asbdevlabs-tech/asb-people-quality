import * as React from "react";
import { Link } from "react-router-dom";
import {
  Users, UserPlus, Clock, Plane, AlertTriangle, GraduationCap, TrendingUp,
  ShieldAlert, Sparkles, ChevronRight, Calendar, FileWarning, Cake, Award, ArrowRight
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { StatusBadge } from "@/components/shared/status-badge";
import { AreaChartCard, BarChartCard, DonutChart, COLORS, PIE_COLORS } from "@/components/charts/charts";
import { employees, leaveRequests, getOpenLeaveRequests, todaysPdks, departments, ohsIncidents, ncrs, trainingRecords } from "@/data";
import { formatNumber, formatDateTR, formatPercent } from "@/lib/utils";

export function HrDashboard() {
  const totalEmployees = employees.length;
  const activeEmployees = employees.filter((e) => e.status === "aktif").length;
  const todayPdks = todaysPdks();
  const onShift = todayPdks.filter((p) => p.status !== "devamsiz" && p.status !== "raporlu").length;
  const absent = todayPdks.filter((p) => p.status === "devamsiz" || p.status === "raporlu").length;
  const openLeaves = getOpenLeaveRequests();
  const openLeaveCount = openLeaves.length;
  const newHires30 = employees.filter((e) => {
    const days = (Date.now() - new Date(e.startDate).getTime()) / (86400000);
    return days <= 30;
  }).length;
  const turnover = ((employees.filter((e) => e.status === "ayrildi").length / totalEmployees) * 100);

  // Department distribution
  const deptDistribution = departments.map((d) => ({
    name: d.name.length > 14 ? d.name.slice(0, 12) + "…" : d.name,
    fullName: d.name,
    value: employees.filter((e) => e.departmentId === d.id).length,
  })).filter((d) => d.value > 0).sort((a, b) => b.value - a.value).slice(0, 8);

  // Last 12 months trend (mocked from random)
  const months = ["Haz","Tem","Ağu","Eyl","Eki","Kas","Ara","Oca","Şub","Mar","Nis","May"];
  const headcountTrend = months.map((m, i) => ({
    month: m,
    aktif: 120 + i * 3 + Math.round(Math.sin(i) * 6),
    ayrilan: 4 + Math.round(Math.cos(i) * 2 + 2),
  }));

  // Department donut
  const donutData = deptDistribution.slice(0, 6).map((d, i) => ({
    name: d.fullName,
    value: d.value,
    color: PIE_COLORS[i % PIE_COLORS.length],
  }));

  // Expiring documents (sertifika/sağlık raporu)
  const expiringSoon = employees
    .filter((e) => e.healthReportExpiresAt)
    .map((e) => ({ employee: e, expiresAt: e.healthReportExpiresAt!, type: "Sağlık Raporu" }))
    .filter((x) => {
      const days = (new Date(x.expiresAt).getTime() - Date.now()) / 86400000;
      return days >= -10 && days <= 60;
    })
    .sort((a, b) => new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime())
    .slice(0, 6);

  // Birthdays
  const today = new Date();
  const birthdays = employees
    .map((e) => {
      const bd = new Date(e.birthDate);
      const next = new Date(today.getFullYear(), bd.getMonth(), bd.getDate());
      if (next < today) next.setFullYear(today.getFullYear() + 1);
      const days = Math.round((next.getTime() - today.getTime()) / 86400000);
      return { employee: e, daysUntil: days, nextDate: next };
    })
    .filter((x) => x.daysUntil <= 30)
    .sort((a, b) => a.daysUntil - b.daysUntil)
    .slice(0, 5);

  const aiInsights = [
    {
      icon: <TrendingUp className="h-4 w-4" />,
      title: "CNC Hattı verim düşüşü",
      message: "Son 30 günde CNC üretim hızı %12 düştü. 3 operatörün CNC İleri eğitimi önerilir.",
      action: "Eğitim ataması yap",
      to: "/hr/training",
      tone: "warning",
    },
    {
      icon: <ShieldAlert className="h-4 w-4" />,
      title: "İSG sertifika riski",
      message: "12 personelin İSG sertifika süresi 30 gün içinde dolacak. Otomatik eğitim planlanabilir.",
      action: "Plan oluştur",
      to: "/hr/training",
      tone: "danger",
    },
    {
      icon: <UserPlus className="h-4 w-4" />,
      title: "İşe alım hızı",
      message: "CNC Operatörü pozisyonunda 2 hafta süredir aday akışı yavaş. Yeni kanal önerilir.",
      action: "Talep güncelle",
      to: "/hr/recruitment",
      tone: "info",
    },
  ];

  // Activity feed
  const activity = [
    { icon: <Plane className="h-3.5 w-3.5" />, text: "Burak Aslan yıllık izin talebi oluşturdu", time: "10 dk önce", tone: "info" },
    { icon: <FileWarning className="h-3.5 w-3.5" />, text: "NCR-2026-0028 boyahane uygunsuzluğu açıldı", time: "45 dk önce", tone: "danger" },
    { icon: <UserPlus className="h-3.5 w-3.5" />, text: "Yeni aday: Ali Yılmaz — CNC Operatörü pozisyonu", time: "1 sa önce", tone: "info" },
    { icon: <Award className="h-3.5 w-3.5" />, text: "Pelin Demir performans değerlendirmesi tamamlandı", time: "2 sa önce", tone: "success" },
    { icon: <Calendar className="h-3.5 w-3.5" />, text: "Yarınki sabah vardiyası yayınlandı", time: "3 sa önce", tone: "info" },
    { icon: <GraduationCap className="h-3.5 w-3.5" />, text: "İSG Temel Eğitim oturumu tamamlandı (24 katılımcı)", time: "1 gün önce", tone: "success" },
  ];

  return (
    <div>
      <PageHeader
        title="İK Genel Bakış"
        description="Özlük, vardiya, izin, eğitim ve İSG verilerinizin özet görünümü."
        breadcrumbs={[{ label: "İnsan Kaynakları" }]}
        actions={
          <>
            <Button variant="outline" size="sm">Rapor İndir</Button>
            <Button size="sm">Yeni Aksiyon</Button>
          </>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4 mb-6">
        <KpiCard label="Toplam Çalışan" value={formatNumber(totalEmployees)} icon={<Users className="h-4 w-4" />} delta={2.4} hint={`${activeEmployees} aktif`} variant="primary" />
        <KpiCard label="Bugünkü Vardiya" value={formatNumber(onShift)} icon={<Clock className="h-4 w-4" />} hint="Sabah + akşam + ofis" variant="info" />
        <KpiCard label="Devamsızlık" value={formatNumber(absent)} icon={<AlertTriangle className="h-4 w-4" />} delta={-0.8} positiveDirection="down" hint="Bugün rapor + gelmedi" variant="warning" />
        <KpiCard label="Açık İzin Talepleri" value={formatNumber(openLeaveCount)} icon={<Plane className="h-4 w-4" />} hint="Onayınızı bekliyor" variant="warning" />
        <KpiCard label="Yeni Başlayan (30g)" value={formatNumber(newHires30)} icon={<UserPlus className="h-4 w-4" />} delta={1.2} variant="success" />
        <KpiCard label="Personel Devir" value={formatPercent(turnover)} icon={<TrendingUp className="h-4 w-4" />} delta={-0.5} positiveDirection="down" variant="default" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Çalışan Sayısı Trendi</CardTitle>
                <CardDescription>Son 12 ay aktif personel ve ayrılan</CardDescription>
              </div>
              <Badge variant="success">+{formatPercent(2.4)} YoY</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <AreaChartCard
              data={headcountTrend}
              xKey="month"
              series={[
                { key: "aktif", name: "Aktif personel", color: COLORS.primary },
                { key: "ayrilan", name: "Ayrılan", color: COLORS.warning },
              ]}
              height={260}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Departman Dağılımı</CardTitle>
            <CardDescription>Aktif personel</CardDescription>
          </CardHeader>
          <CardContent>
            <DonutChart data={donutData} centerLabel="Toplam" centerValue={formatNumber(totalEmployees)} height={200} />
            <div className="mt-4 space-y-1.5">
              {donutData.map((d, i) => (
                <div key={d.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: d.color }} />
                    <span className="truncate">{d.name}</span>
                  </div>
                  <span className="font-semibold tabular-nums">{d.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI Insights */}
      <Card className="mb-6 border-primary/20 bg-gradient-to-br from-primary/[0.04] via-card to-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-lg bg-primary text-primary-foreground inline-flex items-center justify-center">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <CardTitle>AI Önerileri</CardTitle>
                <CardDescription>Geçmiş verileriniz ve üretim KPI'ları üzerinden çıkarımlar</CardDescription>
              </div>
            </div>
            <Badge variant="default">3 yeni</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {aiInsights.map((ai, i) => (
              <div key={i} className="rounded-lg border border-border bg-card p-3.5 flex flex-col gap-2.5">
                <div className="flex items-center gap-2">
                  <div className={`h-7 w-7 rounded-md inline-flex items-center justify-center ${
                    ai.tone === "warning" ? "bg-warning/15 text-warning-foreground" :
                    ai.tone === "danger" ? "bg-destructive/10 text-destructive" :
                    "bg-info/10 text-info"
                  }`}>{ai.icon}</div>
                  <div className="text-sm font-semibold">{ai.title}</div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{ai.message}</p>
                <Link to={ai.to} className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline mt-auto">
                  {ai.action} <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Three columns: shift coverage, expiring docs, birthdays + activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader>
            <CardTitle>Bugünkü Vardiya Yoğunluğu</CardTitle>
            <CardDescription>Saatlik personel sayısı</CardDescription>
          </CardHeader>
          <CardContent>
            <BarChartCard
              data={[
                { saat: "08", kisi: 24 },
                { saat: "10", kisi: 87 },
                { saat: "12", kisi: 94 },
                { saat: "14", kisi: 91 },
                { saat: "16", kisi: 62 },
                { saat: "18", kisi: 38 },
                { saat: "20", kisi: 28 },
                { saat: "22", kisi: 18 },
              ]}
              xKey="saat"
              series={[{ key: "kisi", name: "Çalışan", color: COLORS.primary }]}
              height={200}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Yaklaşan Bitişler</CardTitle>
              <Link to="/hr/employees" className="text-xs text-primary hover:underline">Tümü →</Link>
            </div>
            <CardDescription>Sözleşme · Sertifika · Sağlık raporu</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {expiringSoon.length === 0 && <div className="text-xs text-muted-foreground">Yaklaşan bitiş yok.</div>}
            {expiringSoon.map((x) => {
              const days = Math.round((new Date(x.expiresAt).getTime() - Date.now()) / 86400000);
              const status = days < 0 ? "danger" : days < 14 ? "warning" : "info";
              return (
                <div key={x.employee.id} className="flex items-center gap-3 py-1.5 border-b border-border/60 last:border-0">
                  <Avatar name={x.employee.fullName} size="sm" />
                  <div className="flex-1 min-w-0">
                    <Link to={`/hr/employees/${x.employee.id}`} className="text-sm font-medium hover:text-primary truncate block">
                      {x.employee.fullName}
                    </Link>
                    <div className="text-[11px] text-muted-foreground">{x.type} · {formatDateTR(x.expiresAt)}</div>
                  </div>
                  <Badge variant={status === "danger" ? "danger" : status === "warning" ? "warning" : "info"} size="sm">
                    {days < 0 ? `${-days} gün geçti` : `${days} gün`}
                  </Badge>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Doğum Günleri</CardTitle>
            <CardDescription>Sonraki 30 gün</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {birthdays.length === 0 && <div className="text-xs text-muted-foreground">Bu ay doğum günü yok.</div>}
            {birthdays.map((b) => (
              <div key={b.employee.id} className="flex items-center gap-3 py-1.5 border-b border-border/60 last:border-0">
                <div className="h-9 w-9 rounded-full bg-warning/10 text-warning-foreground flex items-center justify-center">
                  <Cake className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{b.employee.fullName}</div>
                  <div className="text-[11px] text-muted-foreground">{b.employee.departmentName}</div>
                </div>
                <Badge variant="muted" size="sm">{b.daysUntil === 0 ? "Bugün 🎉" : `${b.daysUntil} gün`}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Quick links + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Son Aktiviteler</CardTitle>
            <CardDescription>İK ve Kalite tarafındaki güncel olaylar</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {activity.map((a, i) => (
                <div key={i} className="flex items-center gap-3 py-2 border-b border-border/60 last:border-0">
                  <div className={`h-7 w-7 rounded-md flex items-center justify-center shrink-0 ${
                    a.tone === "danger" ? "bg-destructive/10 text-destructive" :
                    a.tone === "success" ? "bg-success/10 text-success" :
                    "bg-info/10 text-info"
                  }`}>{a.icon}</div>
                  <div className="flex-1 text-sm">{a.text}</div>
                  <span className="text-xs text-muted-foreground">{a.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Hızlı Erişim</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {[
              { to: "/hr/employees", label: "Yeni Personel Ekle", icon: <UserPlus className="h-4 w-4" /> },
              { to: "/hr/leaves", label: "İzin Onaylarım", icon: <Plane className="h-4 w-4" /> },
              { to: "/hr/shifts", label: "Vardiya Planlama", icon: <Calendar className="h-4 w-4" /> },
              { to: "/hr/competency", label: "Yetkinlik Matrisi", icon: <Award className="h-4 w-4" /> },
              { to: "/quality/ncr", label: "Açık NCR'lar", icon: <FileWarning className="h-4 w-4" /> },
            ].map((q) => (
              <Link
                key={q.to}
                to={q.to}
                className="flex items-center gap-3 px-3 py-2 rounded-md border border-border bg-card hover:bg-accent transition-colors text-sm"
              >
                <div className="h-7 w-7 rounded-md bg-primary/10 text-primary flex items-center justify-center">{q.icon}</div>
                <span className="flex-1">{q.label}</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
