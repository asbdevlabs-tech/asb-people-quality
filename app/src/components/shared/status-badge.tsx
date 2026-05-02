import { Badge } from "@/components/ui/badge";

const map: Record<string, { variant: any; label: string }> = {
  // Employee status
  aktif: { variant: "success", label: "Aktif" },
  izinli: { variant: "warning", label: "İzinli" },
  askida: { variant: "danger", label: "Askıda" },
  ayrildi: { variant: "muted", label: "Ayrıldı" },
  // Leave status
  taslak: { variant: "muted", label: "Taslak" },
  yonetici_bekliyor: { variant: "warning", label: "Yönetici Onayı" },
  ik_bekliyor: { variant: "info", label: "İK Onayı" },
  onaylandi: { variant: "success", label: "Onaylandı" },
  reddedildi: { variant: "danger", label: "Reddedildi" },
  iptal: { variant: "muted", label: "İptal" },
  // Inspection
  uygun: { variant: "success", label: "Uygun" },
  uygun_degil: { variant: "danger", label: "Uygun Değil" },
  sartli: { variant: "warning", label: "Şartlı" },
  bekliyor: { variant: "muted", label: "Bekliyor" },
  // NCR / generic
  acildi: { variant: "warning", label: "Açıldı" },
  acik: { variant: "warning", label: "Açık" },
  incelemede: { variant: "info", label: "İncelemede" },
  karantinada: { variant: "warning", label: "Karantinada" },
  iade: { variant: "danger", label: "İade" },
  rework: { variant: "info", label: "Yeniden İşlem" },
  fire: { variant: "danger", label: "Fire" },
  kapali: { variant: "muted", label: "Kapalı" },
  devam: { variant: "info", label: "Devam" },
  dogrulama: { variant: "info", label: "Doğrulama" },
  // Severity
  dusuk: { variant: "muted", label: "Düşük" },
  orta: { variant: "info", label: "Orta" },
  yuksek: { variant: "warning", label: "Yüksek" },
  kritik: { variant: "danger", label: "Kritik" },
  // Shift status
  planli: { variant: "info", label: "Planlı" },
  gerceklesti: { variant: "success", label: "Gerçekleşti" },
  devamsiz: { variant: "danger", label: "Devamsız" },
  raporlu: { variant: "warning", label: "Raporlu" },
  fazla_mesai: { variant: "info", label: "Fazla Mesai" },
  // Requisition
  onay_bekliyor: { variant: "warning", label: "Onay Bekliyor" },
  duraklatildi: { variant: "muted", label: "Duraklatıldı" },
  doldu: { variant: "success", label: "Dolduruldu" },
  // Payroll
  hesaplandi: { variant: "info", label: "Hesaplandı" },
  ik_onayinda: { variant: "warning", label: "İK Onayında" },
  yonetim_onayinda: { variant: "warning", label: "Yönetim Onayında" },
  odendi: { variant: "success", label: "Ödendi" },
  // Common
  planlandi: { variant: "info", label: "Planlandı" },
  tamamlandi: { variant: "success", label: "Tamamlandı" },
  ertelendi: { variant: "muted", label: "Ertelendi" },
  duzeltildi: { variant: "success", label: "Düzeltildi" },
  karar_verildi: { variant: "info", label: "Karar Verildi" },
  tahliye: { variant: "muted", label: "Tahliye" },
  baslatildi: { variant: "info", label: "Başlatıldı" },
  arsiv: { variant: "muted", label: "Arşiv" },
  revize: { variant: "warning", label: "Revize" },
  kayitli: { variant: "info", label: "Kayıtlı" },
  basarisiz: { variant: "danger", label: "Başarısız" },
  ozel_kabul: { variant: "info", label: "Özel Kabul" },
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const m = map[status];
  return <Badge variant={m?.variant ?? "outline"}>{label ?? m?.label ?? status}</Badge>;
}
