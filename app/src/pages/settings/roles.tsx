import * as React from "react";
import { Lock, Shield, Plus } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const roles = [
  { name: "Sistem Yöneticisi", desc: "Tüm modüllere tam erişim", users: 2, perms: ["Tüm modüller","Yetki yönetimi","Sistem ayarları"] },
  { name: "İK Uzmanı", desc: "İK modüllerinde yönetim yetkisi", users: 4, perms: ["Personel CRUD","Bordro Hesaplama","İzin Onay","Eğitim Plan"] },
  { name: "İK Müdürü", desc: "İK + raporlama + onay", users: 1, perms: ["İK tüm yetkiler","Bordro Onay","Stratejik Raporlar"] },
  { name: "Yönetici", desc: "Departman bazlı yönetim", users: 18, perms: ["Kendi ekibini görme","İzin Onay","Performans"] },
  { name: "Vardiya Amiri", desc: "Üretim vardiya yönetimi", users: 6, perms: ["Vardiya Atama","PDKS Görüntüleme","Personel Önerme"] },
  { name: "Kalite Mühendisi", desc: "Kalite modülü tam yetki", users: 5, perms: ["NCR / CAPA / 8D","Kontrol Planları","Tedarikçi Skor"] },
  { name: "Personel", desc: "Self-Servis erişimi", users: 220, perms: ["Profil görüntüleme","İzin talebi","Bordro indirme"] },
];

export function RolesPage() {
  return (
    <div>
      <PageHeader title="Roller & Yetkiler" description="Role-Based Access Control (RBAC) ile modül bazlı yetkilendirme." breadcrumbs={[{ label: "Ayarlar", to: "/settings" }, { label: "Roller" }]} actions={<Button size="sm"><Plus className="h-4 w-4" /> Yeni Rol</Button>} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {roles.map((r, i) => (
          <Card key={i}>
            <CardContent className="pt-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-10 w-10 rounded-md bg-primary/10 text-primary flex items-center justify-center"><Shield className="h-5 w-5" /></div>
                  <div>
                    <div className="font-semibold">{r.name}</div>
                    <div className="text-xs text-muted-foreground">{r.desc}</div>
                  </div>
                </div>
                <Badge variant="info">{r.users} kullanıcı</Badge>
              </div>
              <div className="mt-3 flex flex-wrap gap-1">
                {r.perms.map((p) => <Badge key={p} variant="outline" size="sm">{p}</Badge>)}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
