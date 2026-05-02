import * as React from "react";
import { BarChart3, TrendingUp, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { KpiCard } from "@/components/shared/kpi-card";
import { AreaChartCard, BarChartCard, DonutChart, COLORS, PIE_COLORS } from "@/components/charts/charts";
import { employees, departments, payrollRuns, performanceReviews, trainingRecords, ohsIncidents } from "@/data";
import { formatTRY } from "@/lib/utils";

export function AnalyticsPage() {
  // Department headcount
  const deptData = departments.map((d) => ({
    name: d.name.length > 16 ? d.name.slice(0, 14) + "…" : d.name,
    count: employees.filter((e) => e.departmentId === d.id && e.status !== "ayrildi").length,
  })).filter((d) => d.count > 0).sort((a, b) => b.count - a.count).slice(0, 10);

  // Cost by department
  const items = payrollRuns[0];
  const costByDept = departments.map((d) => ({
    name: d.name.length > 16 ? d.name.slice(0, 14) + "…" : d.name,
    maliyet: employees.filter((e) => e.departmentId === d.id).reduce((sum, e) => sum + e.salary.grossSalary, 0),
  })).filter((d) => d.maliyet > 0).sort((a, b) => b.maliyet - a.maliyet).slice(0, 8);

  // Turnover trend (mock)
  const turnoverTrend = ["Haz","Tem","Ağu","Eyl","Eki","Kas","Ara","Oca","Şub","Mar","Nis","May"].map((m, i) => ({
    ay: m, oran: 1.2 + Math.sin(i / 2) * 0.6 + Math.random() * 0.3,
  }));

  // Education pie
  const eduData = ["lisans","onlisans","lise","yuksek_lisans","ilkogretim"].map((lvl) => ({
    name: lvl === "lisans" ? "Lisans" : lvl === "onlisans" ? "Önlisans" : lvl === "lise" ? "Lise" : lvl === "yuksek_lisans" ? "Y. Lisans" : "İlköğretim",
    value: employees.filter((e) => e.educationLevel === lvl).length,
  }));

  // Gender pie
  const genderData = [
    { name: "Erkek", value: employees.filter((e) => e.gender === "erkek").length, color: COLORS.primary },
    { name: "Kadın", value: employees.filter((e) => e.gender === "kadin").length, color: COLORS.warning },
  ];

  // Tenure distribution
  const tenure = employees.map((e) => {
    const yrs = (Date.now() - new Date(e.startDate).getTime()) / (365 * 86400000);
    return yrs;
  });
  const tenureBuckets = [
    { name: "0-1y", count: tenure.filter((y) => y < 1).length },
    { name: "1-3y", count: tenure.filter((y) => y >= 1 && y < 3).length },
    { name: "3-5y", count: tenure.filter((y) => y >= 3 && y < 5).length },
    { name: "5-10y", count: tenure.filter((y) => y >= 5 && y < 10).length },
    { name: "10y+", count: tenure.filter((y) => y >= 10).length },
  ];

  return (
    <div>
      <PageHeader
        title="İK Analitik"
        description="Strategik İK göstergeleri ve veri görselleştirme."
        breadcrumbs={[{ label: "İK", to: "/hr" }, { label: "Analitik" }]}
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <KpiCard label="Toplam Çalışan" value={employees.filter((e) => e.status !== "ayrildi").length} variant="primary" />
        <KpiCard label="Toplam Brüt Maliyet" value={formatTRY(items?.totalGross ?? 0)} variant="info" hint={items?.period} />
        <KpiCard label="Ortalama Performans" value={Math.round(performanceReviews.reduce((s, r) => s + r.overallScore, 0) / performanceReviews.length)} variant="success" />
        <KpiCard label="İş Kazası (Bu Yıl)" value={ohsIncidents.filter((i) => i.type === "is_kazasi").length} variant="warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Departman Bazlı Çalışan Sayısı</CardTitle></CardHeader>
          <CardContent><BarChartCard data={deptData} xKey="name" series={[{ key: "count", name: "Personel", color: COLORS.primary }]} layout="vertical" height={320} /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Cinsiyet Dağılımı</CardTitle></CardHeader>
          <CardContent><DonutChart data={genderData} centerLabel="Toplam" centerValue={genderData.reduce((s, x) => s + x.value, 0)} /></CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <Card>
          <CardHeader><CardTitle>Personel Devir Oranı</CardTitle><CardDescription>Aylık % değişim</CardDescription></CardHeader>
          <CardContent><AreaChartCard data={turnoverTrend} xKey="ay" series={[{ key: "oran", name: "Devir %", color: COLORS.danger }]} height={240} /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Kıdem Dağılımı</CardTitle></CardHeader>
          <CardContent><BarChartCard data={tenureBuckets} xKey="name" series={[{ key: "count", name: "Personel", color: COLORS.info }]} height={240} /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Eğitim Seviyesi</CardTitle></CardHeader>
          <CardContent><DonutChart data={eduData.map((d, i) => ({ ...d, color: PIE_COLORS[i] }))} /></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div><CardTitle>Departman Bazlı Maliyet</CardTitle><CardDescription>Brüt aylık maaş toplamı</CardDescription></div>
            <Sparkles className="h-4 w-4 text-primary" />
          </div>
        </CardHeader>
        <CardContent>
          <BarChartCard data={costByDept} xKey="name" series={[{ key: "maliyet", name: "Maliyet (₺)", color: COLORS.primary }]} layout="vertical" height={300} yFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
        </CardContent>
      </Card>
    </div>
  );
}
