import * as React from "react";
import { Camera, Sparkles, Upload, AlertTriangle, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { KpiCard } from "@/components/shared/kpi-card";

export function AiVisionPage() {
  const samples = [
    { id: 1, label: "Boya yüzey hatası", confidence: 94, severity: "yuksek", area: "Boyahane" },
    { id: 2, label: "Kenar bant açıklığı", confidence: 88, severity: "orta", area: "KB Hattı" },
    { id: 3, label: "CNC delik kayması", confidence: 76, severity: "dusuk", area: "CNC-02" },
    { id: 4, label: "Çizik tespit", confidence: 91, severity: "orta", area: "Son Kontrol" },
  ];
  return (
    <div>
      <PageHeader
        title="AI Görüntü Analizi"
        description="Üretim hatlarındaki kamera akışlarını analiz eder ve hataları otomatik tespit eder."
        breadcrumbs={[{ label: "Kalite", to: "/quality" }, { label: "AI Görüntü" }]}
        actions={<Button size="sm"><Upload className="h-4 w-4" /> Görüntü Yükle</Button>}
      />
      <Card className="mb-5 border-primary/20 bg-gradient-to-br from-primary/[0.04] via-card to-card">
        <CardContent className="pt-5">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-lg bg-primary text-primary-foreground inline-flex items-center justify-center"><Sparkles className="h-5 w-5" /></div>
            <div className="flex-1">
              <div className="font-semibold">Beta Modülü — Üretim Görüntü Modeli</div>
              <p className="text-sm text-muted-foreground mt-0.5">Eğitilmiş YOLOv8 tabanlı model — boya, kenar bant, çizik ve montaj hatalarını gerçek zamanlı tespit eder.</p>
            </div>
            <Badge variant="info">v0.4 Beta</Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <KpiCard label="Bugün İşlenen" value={1240} icon={<Camera className="h-4 w-4" />} variant="primary" />
        <KpiCard label="Tespit Edilen Hata" value={28} icon={<AlertTriangle className="h-4 w-4" />} variant="warning" />
        <KpiCard label="Doğruluk Oranı" value="%92.4" icon={<CheckCircle2 className="h-4 w-4" />} variant="success" />
        <KpiCard label="Aktif Kamera" value={6} variant="info" />
      </div>

      <Card>
        <CardHeader><CardTitle>Son Tespitler</CardTitle><CardDescription>Confidence skoru &gt; 70%</CardDescription></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {samples.map((s) => (
              <div key={s.id} className="rounded-lg border border-border overflow-hidden">
                <div className="aspect-video bg-gradient-to-br from-muted to-muted/40 relative flex items-center justify-center">
                  <Camera className="h-8 w-8 text-muted-foreground/40" />
                  <Badge className="absolute top-2 right-2" variant={s.severity === "yuksek" ? "danger" : s.severity === "orta" ? "warning" : "muted"} size="sm">{s.severity}</Badge>
                </div>
                <div className="p-3">
                  <div className="font-medium text-sm">{s.label}</div>
                  <div className="text-xs text-muted-foreground">{s.area}</div>
                  <div className="mt-2 flex items-center gap-2">
                    <Progress value={s.confidence} className="flex-1" variant="success" />
                    <span className="text-xs font-bold tabular-nums">{s.confidence}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
