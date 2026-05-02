# ASB Yazılım v10 — People & Quality Platform

Mobilya üretim ve perakende sektörü için entegre **İnsan Kaynakları + Kalite Yönetim Sistemi** web uygulaması. ERP'den bağımsız çalışır, ileride üretim, bordro, PDKS ve vardiya sistemleriyle entegre edilebilir mimarideyle tasarlandı.

## Teknoloji

- **Frontend:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS v3
- **Charts:** Recharts
- **Routing:** React Router v7
- **State:** Zustand
- **Icons:** lucide-react

## Modüller

### İnsan Kaynakları
Genel Bakış · Personel Özlük · İşe Alım & ATS · Vardiya Planlama · PDKS · Bordro & Tahakkuk · İzin Yönetimi · Performans · Eğitim & Gelişim · Yetkinlik Matrisi · İSG · Kariyer & Yedekleme · Çıkış Yönetimi · İK Analitik · Self-Servis Portal

### Kalite Yönetim Sistemi
Genel Bakış · IQC/IPQC/OQC Kontrolleri · Kontrol Planları · NCR · Karantina · CAPA · 8D · Tedarikçi Kalite Skoru · AI Görüntü Analizi

### Üretim (Hafif)
İş Emirleri · Makineler

### Ayarlar
Sistem Ayarları · Roller & Yetkiler · Organizasyon

## HR ↔ Kalite Entegrasyonu

- NCR'larda sorumlu personel bağlantısı
- Hata kayıtlarından otomatik eğitim ataması tetikleme
- Yetkinlik gap algılama
- İSG olaylarıyla bağlantı
- Performans KPI etkisi

## Çalıştırma

```bash
cd app
npm install
npm run dev
```

Tarayıcıda http://localhost:5173 adresine git.

## Demo hesapları

| Rol | E-posta | Şifre |
|---|---|---|
| Sistem Yöneticisi | admin@asbyazilim.com | admin123 |
| İK Uzmanı | ik@asbyazilim.com | ik123 |
| Yönetici | yonetici@asbyazilim.com | yonetici123 |
| Vardiya Amiri | vardiya@asbyazilim.com | vardiya123 |
| Personel | personel@asbyazilim.com | personel123 |

## Build

```bash
cd app
npm run build      # tsc + vite build
npm run preview    # serve build çıktısı
```

## Proje yapısı

```
app/src/
├── components/
│   ├── ui/           # Button, Card, Input, Badge, Tabs, Dialog, ...
│   ├── layout/       # Sidebar, Topbar, AppLayout
│   ├── shared/       # DataTable, FilterBar, KpiCard, PageHeader, StatusBadge
│   └── charts/       # Recharts wrappers
├── pages/
│   ├── auth/         # Login
│   ├── hr/           # 15 İK ekranı
│   ├── quality/      # 9 Kalite ekranı
│   ├── production/   # Üretim
│   └── settings/     # Ayarlar
├── data/             # Mock veri (64 personel, vardiyalar, kalite kayıtları, ...)
├── store/            # Zustand auth store
├── types/            # Tüm domain tipleri
├── routes/           # React Router yapılandırması
└── lib/              # Yardımcı fonksiyonlar (formatTRY, tenureFromDate, cn, ...)
```

---

© 2026 ASB Yazılım
