import * as React from "react";
import { Settings, Save, Globe, Bell, Database, Shield } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export function SettingsPage() {
  return (
    <div>
      <PageHeader title="Sistem Ayarları" description="Şirket bilgileri, lokalizasyon, bildirim ve entegrasyon ayarları." breadcrumbs={[{ label: "Ayarlar" }]} actions={<Button size="sm"><Save className="h-4 w-4" /> Kaydet</Button>} />
      <Tabs defaultValue="genel">
        <TabsList>
          <TabsTrigger value="genel"><Settings className="h-3.5 w-3.5" /> Genel</TabsTrigger>
          <TabsTrigger value="lokal"><Globe className="h-3.5 w-3.5" /> Lokalizasyon</TabsTrigger>
          <TabsTrigger value="bildirim"><Bell className="h-3.5 w-3.5" /> Bildirim</TabsTrigger>
          <TabsTrigger value="entegre"><Database className="h-3.5 w-3.5" /> Entegrasyon</TabsTrigger>
          <TabsTrigger value="guvenlik"><Shield className="h-3.5 w-3.5" /> Güvenlik</TabsTrigger>
        </TabsList>
        <TabsContent value="genel">
          <Card>
            <CardHeader><CardTitle>Şirket Bilgileri</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div><Label>Şirket Adı</Label><Input defaultValue="ASB Yazılım" /></div>
              <div><Label>Vergi No</Label><Input defaultValue="1234567890" /></div>
              <div><Label>Adres</Label><Input defaultValue="OSB 4. Cad. No: 12, Kayseri" /></div>
              <div><Label>Telefon</Label><Input defaultValue="+90 (352) 322 11 22" /></div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="lokal">
          <Card>
            <CardHeader><CardTitle>Lokalizasyon</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div><Label>Dil</Label><Select><option>Türkçe</option><option>English</option></Select></div>
              <div><Label>Para Birimi</Label><Select><option>₺ TRY</option><option>$ USD</option><option>€ EUR</option></Select></div>
              <div><Label>Saat Dilimi</Label><Select><option>Europe/Istanbul (UTC+3)</option></Select></div>
              <div><Label>Tarih Formatı</Label><Select><option>DD.MM.YYYY</option><option>DD/MM/YYYY</option></Select></div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="bildirim">
          <Card>
            <CardHeader><CardTitle>Bildirim Tercihleri</CardTitle><CardDescription>Sistem olayları için e-posta ve uygulama bildirimleri</CardDescription></CardHeader>
            <CardContent>
              <div className="space-y-2">
                {["Yeni izin talebi","NCR açıldığında","Sertifika 30 gün içinde dolacaksa","Vardiya açığı oluştuğunda","Bordro tamamlandığında"].map((label) => (
                  <label key={label} className="flex items-center justify-between p-3 rounded-md border border-border/60">
                    <span className="text-sm">{label}</span>
                    <input type="checkbox" defaultChecked className="h-4 w-4" />
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="entegre">
          <Card>
            <CardHeader><CardTitle>Entegrasyonlar</CardTitle><CardDescription>ERP, PDKS, banka ve e-imza entegrasyonları</CardDescription></CardHeader>
            <CardContent className="space-y-2">
              {[
                { name: "ERP Sistemi", status: "Bağlandı", color: "success" },
                { name: "Turnike / PDKS", status: "Bağlandı", color: "success" },
                { name: "Banka API (Garanti)", status: "Bağlanıyor", color: "warning" },
                { name: "E-İmza", status: "Bağlı Değil", color: "muted" },
                { name: "AI Görüntü Modeli", status: "Beta", color: "info" },
              ].map((i, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-md border border-border/60">
                  <span className="text-sm font-medium">{i.name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    i.color === "success" ? "bg-success/10 text-success" :
                    i.color === "warning" ? "bg-warning/15 text-warning-foreground" :
                    i.color === "info" ? "bg-info/10 text-info" :
                    "bg-muted text-muted-foreground"
                  }`}>{i.status}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="guvenlik">
          <Card>
            <CardHeader><CardTitle>Güvenlik</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <div>İki faktörlü doğrulama, IP kısıtlama, oturum süresi ve denetim logları.</div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
