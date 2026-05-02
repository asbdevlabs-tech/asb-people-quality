import * as React from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, AlertTriangle, FileSearch, Box, Truck, Sparkles, ArrowRight, Camera, ClipboardCheck, Layers } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AreaChartCard, BarChartCard, DonutChart, COLORS, PIE_COLORS } from "@/components/charts/charts";
import { inspections, ncrs, capas, eightDs, supplierScores, quarantineLots } from "@/data";
import { formatPercent, formatNumber } from "@/lib/utils";

export function QualityDashboard() {
  const total = inspections.length;
  const okRate = inspections.filter((i) => i.result === "uygun").length / Math.max(1, total) * 100;
  const failRate = inspections.filter((i) => i.result === "uygun_degil").length / Math.max(1, total) * 100;
  const openNcr = ncrs.filter((n) => n.status !== "kapali").length;
  const openCapa = capas.filter((c) => c.status !== "kapali").length;
  const open8d = eightDs.filter((e) => e.status !== "kapali").length;

  // Defect type breakdown
  const defectMap = new Map<string, number>();
  ncrs.forEach((n) => defectMap.set(n.defectType, (defectMap.get(n.defectType) ?? 0) + n.quantity));
  const defectData = Array.from(defectMap.entries()).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 6);

  // Trend last 8 weeks NCR
  const ncrTrend = Array.from({ length: 8 }, (_, i) => {
    const end = new Date();
    end.setDate(end.getDate() - (7 - i) * 7);
    const start = new Date(end);
    start.setDate(start.getDate() - 7);
    return {
      hafta: `H-${7 - i}`,
      acilan: ncrs.filter((n) => new Date(n.date) >= start && new Date(n.date) < end).length,
      kapanan: ncrs.filter((n) => n.status === "kapali" && new Date(n.date) >= start && new Date(n.date) < end).length,
    };
  });

  return (
    <div>
      <PageHeader
        title="Kalite Yönetim Sistemi"
        description="Giriş, süreç ve son kontroller, NCR/CAPA/8D, tedarikçi performansı."
        breadcrumbs={[{ label: "Kalite" }]}
      />

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-5">
        <KpiCard label="Uygunluk Oranı" value={formatPercent(okRate)} icon={<CheckCircle2 className="h-4 w-4" />} delta={1.2} variant="success" />
        <KpiCard label="Hata Oranı" value={formatPercent(failRate)} icon={<AlertTriangle className="h-4 w-4" />} delta={-0.4} positiveDirection="down" variant="warning" />
        <KpiCard label="Açık NCR" value={openNcr} icon={<AlertTriangle className="h-4 w-4" />} variant="danger" />
        <KpiCard label="Açık CAPA" value={openCapa} icon={<FileSearch className="h-4 w-4" />} variant="info" />
        <KpiCard label="Aktif 8D" value={open8d} icon={<Layers className="h-4 w-4" />} variant="warning" />
        <KpiCard label="Karantina Partileri" value={quarantineLots.filter((q) => q.status === "karantinada").length} icon={<Box className="h-4 w-4" />} variant="default" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div><CardTitle>NCR Trendi</CardTitle><CardDescription>Açılan vs kapanan (haftalık)</CardDescription></div>
              <Badge variant="success">8 hafta</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <AreaChartCard
              data={ncrTrend} xKey="hafta"
              series={[
                { key: "acilan", name: "Açılan", color: COLORS.danger },
                { key: "kapanan", name: "Kapanan", color: COLORS.success },
              ]}
              height={260}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Hata Tipi Dağılımı</CardTitle><CardDescription>Toplam adet bazında</CardDescription></CardHeader>
          <CardContent>
            <DonutChart data={defectData.map((d, i) => ({ name: d.name, value: d.value, color: PIE_COLORS[i % PIE_COLORS.length] }))} centerLabel="Toplam" centerValue={defectData.reduce((s, x) => s + x.value, 0)} />
            <div className="mt-3 space-y-1.5">
              {defectData.slice(0, 4).map((d, i) => (
                <div key={d.name} className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{ background: PIE_COLORS[i] }} /> {d.name}</span>
                  <span className="tabular-nums font-semibold">{d.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-5 border-primary/20 bg-gradient-to-br from-primary/[0.04] via-card to-card">
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-primary text-primary-foreground inline-flex items-center justify-center"><Sparkles className="h-4 w-4" /></div>
            <div><CardTitle>AI Önerileri (Kalite × İK)</CardTitle><CardDescription>İK ile entegre kök neden çıkarımı</CardDescription></div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { tone: "warning", icon: <AlertTriangle className="h-4 w-4" />, title: "Kenar bantlama bölümünde hata artıyor", msg: "Son 14 günde 3 farklı operatörden kaynaklı 8 NCR. Kalite eğitimi ve yetkinlik yeniden değerlendirme önerilir.", action: "Eğitim ata", to: "/hr/training" },
              { tone: "danger", icon: <Truck className="h-4 w-4" />, title: "Tedarikçi 'Hep Boya' rating düştü", msg: "Bu ay 4 NCR. Tedarikçi uyarı sürecine girmeli.", action: "Tedarikçi sayfası", to: "/quality/suppliers" },
              { tone: "info", icon: <Camera className="h-4 w-4" />, title: "AI görüntü modelinde 240 yeni kayıt", msg: "Boya yüzeyi 240 görüntü işlendi, 12 anomali tespit edildi.", action: "AI Vision aç", to: "/quality/ai-vision" },
            ].map((ai, i) => (
              <div key={i} className="rounded-lg border border-border bg-card p-3.5 flex flex-col gap-2.5">
                <div className="flex items-center gap-2">
                  <div className={`h-7 w-7 rounded-md inline-flex items-center justify-center ${
                    ai.tone === "warning" ? "bg-warning/15 text-warning-foreground" :
                    ai.tone === "danger" ? "bg-destructive/10 text-destructive" :
                    "bg-info/10 text-info"
                  }`}>{ai.icon}</div>
                  <div className="text-sm font-semibold">{ai.title}</div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{ai.msg}</p>
                <Link to={ai.to} className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline mt-auto">
                  {ai.action} <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle>Açık NCR'lar (Son 5)</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {ncrs.filter((n) => n.status !== "kapali").slice(0, 5).map((n) => (
                <Link key={n.id} to="/quality/ncr" className="flex items-center gap-3 p-3 rounded-md border border-border/60 hover:bg-accent transition-colors">
                  <div className={`h-8 w-8 rounded-md flex items-center justify-center ${n.severity === "kritik" || n.severity === "yuksek" ? "bg-destructive/10 text-destructive" : "bg-warning/15 text-warning-foreground"}`}>
                    <AlertTriangle className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{n.code} · {n.defectType}</div>
                    <div className="text-xs text-muted-foreground">{n.productName} · {n.quantity} adet etkilendi</div>
                  </div>
                  <Badge variant={n.severity === "kritik" ? "danger" : "warning"} size="sm">{n.severity}</Badge>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Tedarikçi Skor Tablosu</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {supplierScores.map((s) => (
                <div key={s.supplierId} className="flex items-center gap-3 p-3 rounded-md border border-border/60">
                  <div className={`h-8 w-8 rounded-md flex items-center justify-center font-bold text-sm ${
                    s.rating === "A" ? "bg-success/15 text-success" :
                    s.rating === "B" ? "bg-info/15 text-info" :
                    s.rating === "C" ? "bg-warning/15 text-warning-foreground" :
                    "bg-destructive/10 text-destructive"
                  }`}>{s.rating}</div>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{s.supplierName}</div>
                    <div className="text-xs text-muted-foreground">{s.category} · NCR {s.ncrCount}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold tabular-nums">{s.acceptanceRate}%</div>
                    <div className="text-[10px] text-muted-foreground">kabul</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
