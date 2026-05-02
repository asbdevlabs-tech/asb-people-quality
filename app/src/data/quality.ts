import type {
  QualityInspection, NonConformanceReport, CapaAction, EightDReport,
  SupplierQualityScore, ControlPlan, QuarantineLot, ProductionOrder
} from "@/types";
import { employees } from "./employees";
import { machines } from "./skills";
import { rnd, rndInt, maybe, pick, dateNDaysAgo, dateNDaysFromNow, seedReset } from "./seed";

const products = [
  { code: "GRD-1200-W", name: "Gardırop 6 Kapaklı Beyaz" },
  { code: "GRD-1800-O", name: "Gardırop 8 Kapaklı Oak" },
  { code: "YKO-3-G", name: "Yatak Odası 3'lü Gri" },
  { code: "MTF-2-X", name: "Mutfak Üst Modül - Beyaz" },
  { code: "TVS-180-W", name: "TV Sehpası 180 cm Beyaz" },
  { code: "SHP-42-G", name: "Şifonyer 4 Çekmeceli" },
  { code: "KMD-150-A", name: "Komidin 2 Çekmeceli" },
  { code: "YST-90-K", name: "Yatak Başlığı 90 cm Kapitone" },
];

const suppliers = [
  { id: "sup-1", name: "Karatay Sunta A.Ş." },
  { id: "sup-2", name: "MDF Plus Endüstri" },
  { id: "sup-3", name: "Hep Boya Kimya" },
  { id: "sup-4", name: "Atılım Mobilya Aksesuar" },
  { id: "sup-5", name: "Yıldız Kenar Bantları" },
  { id: "sup-6", name: "Ege Cam ve Ayna" },
];

const defectTypes = [
  "Yüzey çizik",
  "Boya akma",
  "Kenar bant açıklığı",
  "Ölçü uyumsuzluğu",
  "Eksik parça",
  "Aksesuar hatası",
  "Renk farkı",
  "Çatlak / kırık",
  "Etiket hatası",
  "Paketleme hasarı",
];

const qualityInspectors = employees.filter((e) => e.departmentId === "dep-8");

export function generateInspections(): QualityInspection[] {
  seedReset(2041);
  const out: QualityInspection[] = [];
  for (let i = 1; i <= 80; i++) {
    const stage = pick(["giris","surec","son","denetim"] as const);
    const product = pick(products);
    const inspector = qualityInspectors.length ? pick(qualityInspectors) : employees[0]!;
    const sample = rndInt(5, 50);
    const defect = stage === "giris" ? rndInt(0, Math.floor(sample * 0.1)) : rndInt(0, Math.floor(sample * 0.05));
    const result = defect === 0 ? "uygun" : defect <= 2 ? "sartli" : maybe(0.8) ? "uygun_degil" : "sartli";
    out.push({
      id: `qci-${i}`,
      code: `QC-${stage.toUpperCase()}-${String(i).padStart(4, "0")}`,
      stage,
      date: dateNDaysAgo(rndInt(0, 60)),
      productCode: product.code,
      productName: product.name,
      batchNo: `B-${rndInt(20240, 20269)}`,
      supplierId: stage === "giris" ? pick(suppliers).id : undefined,
      supplierName: stage === "giris" ? pick(suppliers).name : undefined,
      machineId: stage === "surec" ? pick(machines).id : undefined,
      inspectorId: inspector.id,
      inspectorName: inspector.fullName,
      sampleSize: sample,
      defectCount: defect,
      result,
      notes: result !== "uygun" ? pick(defectTypes) : undefined,
      measurements: rndInt(0, 1) ? [
        { parameter: "Boy (mm)", expected: "1800±2", actual: `${1800 + rndInt(-3, 3)}`, pass: true },
        { parameter: "En (mm)", expected: "600±2", actual: `${600 + rndInt(-2, 2)}`, pass: true },
        { parameter: "Renk Lab(b)", expected: "12.0±0.5", actual: `${(12 + (rnd() - 0.5)).toFixed(2)}`, pass: maybe(0.85) },
      ] : undefined,
    });
  }
  return out;
}

export const inspections = generateInspections();

export function generateNCRs(): NonConformanceReport[] {
  seedReset(2042);
  const out: NonConformanceReport[] = [];
  // pick production employees
  const prodEmployees = employees.filter((e) => ["dep-3","dep-4","dep-5","dep-6","dep-7"].includes(e.departmentId));
  for (let i = 1; i <= 28; i++) {
    const product = pick(products);
    const source = pick(["iqc","ipqc","oqc","saha","musteri","ic_denetim"] as const);
    const respEmp = source === "iqc" ? undefined : (prodEmployees.length ? pick(prodEmployees) : undefined);
    const status = pick([
      "acildi","incelemede","incelemede","karantinada","rework","kapali","kapali"
    ] as const);
    out.push({
      id: `ncr-${i}`,
      code: `NCR-2026-${String(i).padStart(4, "0")}`,
      date: dateNDaysAgo(rndInt(0, 90)),
      source,
      productCode: product.code,
      productName: product.name,
      batchNo: `B-${rndInt(20240, 20269)}`,
      defectType: pick(defectTypes),
      severity: pick(["dusuk","orta","orta","yuksek","kritik"] as const),
      quantity: rndInt(1, 80),
      rootCause: maybe(0.55) ? pick(["Operatör hatası","Makine kalibrasyon","Hammadde kalitesi","Eğitim eksikliği","Prosedür ihlali"]) : undefined,
      responsibleEmployeeId: respEmp?.id,
      responsibleEmployeeName: respEmp?.fullName,
      responsibleMachineId: source === "ipqc" ? pick(machines).id : undefined,
      supplierId: source === "iqc" ? pick(suppliers).id : undefined,
      supplierName: source === "iqc" ? pick(suppliers).name : undefined,
      capaId: maybe(0.5) ? `cpa-${rndInt(1, 18)}` : undefined,
      eightDId: maybe(0.2) ? `8d-${rndInt(1, 5)}` : undefined,
      disposition: status === "kapali" ? pick(["rework","fire","ozel_kabul"] as const) : undefined,
      status,
      cost: rndInt(500, 25000),
      description: `${pick(defectTypes)} tespit edildi, kök neden incelemesi yapılmaktadır.`,
      triggersTrainingId: maybe(0.3) ? "trn-4" : undefined,
      competencyGapNoted: maybe(0.25),
    });
  }
  return out;
}

export const ncrs = generateNCRs();

export function generateCapas(): CapaAction[] {
  seedReset(2043);
  const out: CapaAction[] = [];
  for (let i = 1; i <= 18; i++) {
    const owner = employees[rndInt(0, employees.length - 1)]!;
    out.push({
      id: `cpa-${i}`,
      code: `CAPA-2026-${String(i).padStart(3, "0")}`,
      ncrId: maybe(0.7) ? `ncr-${rndInt(1, 28)}` : undefined,
      source: pick(["ncr","ncr","denetim","musteri","is_kazasi","iyilestirme"] as const),
      type: pick(["duzeltici","duzeltici","onleyici"] as const),
      title: pick([
        "Kenar bantlama proses sıcaklığının optimize edilmesi",
        "CNC operatör eğitiminin tekrarlanması",
        "Boyahane filtre değişim periyodunun kısaltılması",
        "Tedarikçi giriş kalite şartnamesinin revizyonu",
        "Forklift geçiş koridoru işaretlemelerinin yenilenmesi",
        "Paketleme öncesi son kontrol formu güncellenmesi",
      ]),
      description: "Kök neden analizine göre belirlenen aksiyon planı uygulamaya alınmıştır.",
      rootCause: pick(["İnsan","Makine","Yöntem","Malzeme","Ölçüm","Çevre"]),
      ownerId: owner.id,
      ownerName: owner.fullName,
      dueDate: dateNDaysFromNow(rndInt(-15, 60)),
      status: pick(["acik","devam","devam","dogrulama","kapali"] as const),
      effectivenessVerified: maybe(0.4),
      verifiedAt: maybe(0.4) ? dateNDaysAgo(rndInt(1, 30)) : undefined,
      verifiedBy: maybe(0.4) ? "Kalite Müdürü" : undefined,
      triggersTrainingId: maybe(0.3) ? "trn-4" : undefined,
      triggersCompetencyReassessment: maybe(0.3),
      affectedDepartmentId: pick(["dep-3","dep-4","dep-5","dep-6","dep-7","dep-8"]),
    });
  }
  return out;
}

export const capas = generateCapas();

export function generate8Ds(): EightDReport[] {
  seedReset(2044);
  const out: EightDReport[] = [];
  for (let i = 1; i <= 5; i++) {
    const owner = employees.find((e) => e.departmentId === "dep-8") ?? employees[0]!;
    const product = pick(products);
    out.push({
      id: `8d-${i}`,
      code: `8D-2026-${String(i).padStart(3, "0")}`,
      ncrId: `ncr-${rndInt(1, 28)}`,
      customer: pick(["Enza Mağaza-1","Modalife Bayi","B2B - Otel Projesi","İhracat - Almanya"]),
      productCode: product.code,
      problem: `${product.name} ürününde ${pick(defectTypes).toLowerCase()} tespit edildi.`,
      d1Team: ["Kalite Mühendisi","Üretim Şefi","Bakım Teknisyeni","İK"],
      d2Description: "Müşteri şikayetinde belirtilen kusur ürün üzerinde doğrulandı.",
      d3InterimAction: "Tüm sevkiyat hattı durduruldu, son üretim partisi karantinaya alındı.",
      d4RootCause: "Kenar bantlama presleme süresi spek dışı; sıcaklık sensörü kalibrasyonu kayıp.",
      d5PermanentAction: "Sensör değişimi + günlük doğrulama prosedürü eklenmesi.",
      d6Implementation: "Aksiyon planı 2 hafta içinde sahaya yansıtılacak.",
      d7Prevention: "Tüm kenar bantlama makinaları için kalibrasyon takvimi PRV-12.",
      d8Recognition: "Hata tespitini hızlı yapan kalite kontrol ekibine takdir bildirildi.",
      ownerId: owner.id,
      ownerName: owner.fullName,
      status: pick(["acik","devam","dogrulama","kapali"] as const),
      openedAt: dateNDaysAgo(rndInt(10, 90)),
      closedAt: maybe(0.4) ? dateNDaysAgo(rndInt(0, 10)) : undefined,
    });
  }
  return out;
}

export const eightDs = generate8Ds();

export function generateSupplierScores(): SupplierQualityScore[] {
  seedReset(2045);
  return suppliers.map((s) => {
    const acc = rndInt(80, 99);
    return {
      supplierId: s.id,
      supplierName: s.name,
      category: pick(["Sunta / MDF","Boya & Kimyasal","Aksesuar","Bant & Kenar","Cam"]),
      acceptanceRate: acc,
      ncrCount: rndInt(0, 8),
      onTimeDelivery: rndInt(78, 99),
      averageDefectRate: parseFloat((rnd() * 4).toFixed(2)),
      totalSpend: rndInt(500000, 5000000),
      rating: acc >= 95 ? "A" : acc >= 88 ? "B" : acc >= 80 ? "C" : "D",
      lastAuditDate: dateNDaysAgo(rndInt(30, 360)),
      trend: pick(["yukseliyor","stabil","stabil","duşuyor"] as const),
    };
  });
}

export const supplierScores = generateSupplierScores();

export const controlPlans: ControlPlan[] = [
  {
    id: "cp-1",
    code: "KP-GRD-001",
    productCode: "GRD-1200-W",
    productName: "Gardırop 6 Kapaklı Beyaz",
    stage: "son",
    parameters: [
      { code: "P1", name: "Yükseklik (mm)", method: "Şerit metre", sampleFrequency: "Her parti %5", spec: "2100", tolerance: "±2", responsible: "Kalite Kontrol" },
      { code: "P2", name: "Kapak boşluğu", method: "Mastar", sampleFrequency: "Her ürün", spec: "1.5", tolerance: "±0.5", responsible: "Operatör" },
      { code: "P3", name: "Yüzey parlaklık", method: "Glossmeter 60°", sampleFrequency: "Her parti %2", spec: "65", tolerance: "±5", responsible: "Kalite" },
    ],
    validFrom: dateNDaysAgo(120),
    version: "v1.3",
    status: "aktif",
  },
  {
    id: "cp-2",
    code: "KP-MTF-001",
    productCode: "MTF-2-X",
    productName: "Mutfak Üst Modül",
    stage: "surec",
    parameters: [
      { code: "P1", name: "Kenar bant yapışması", method: "Görsel + tırnak testi", sampleFrequency: "Saatte 1", spec: "Tam yapışma", tolerance: "Açıklık yok", responsible: "Operatör" },
      { code: "P2", name: "Delik konumu", method: "Şablon", sampleFrequency: "Her parça", spec: "32mm grid", tolerance: "±0.3", responsible: "Operatör" },
    ],
    validFrom: dateNDaysAgo(60),
    version: "v1.0",
    status: "aktif",
  },
  {
    id: "cp-3",
    code: "KP-IQC-MDF",
    productCode: "MDF-18",
    productName: "MDF 18mm Hammadde",
    stage: "giris",
    parameters: [
      { code: "P1", name: "Kalınlık (mm)", method: "Mikrometre", sampleFrequency: "Her parti 5 nokta", spec: "18.0", tolerance: "±0.2", responsible: "IQC" },
      { code: "P2", name: "Yoğunluk (kg/m³)", method: "Numune tartım", sampleFrequency: "Her parti", spec: "720", tolerance: "±20", responsible: "IQC" },
      { code: "P3", name: "Nem (%)", method: "Nem ölçer", sampleFrequency: "Her parti", spec: "8", tolerance: "±2", responsible: "IQC" },
    ],
    validFrom: dateNDaysAgo(180),
    version: "v2.1",
    status: "aktif",
  },
];

export function generateQuarantine(): QuarantineLot[] {
  seedReset(2046);
  const out: QuarantineLot[] = [];
  for (let i = 1; i <= 8; i++) {
    const product = pick(products);
    const decided = maybe(0.6);
    out.push({
      id: `qrn-${i}`,
      code: `QRN-2026-${String(i).padStart(3, "0")}`,
      productCode: product.code,
      productName: product.name,
      quantity: rndInt(20, 250),
      unit: pick(["adet","m²","kg"]),
      enteredAt: dateNDaysAgo(rndInt(1, 45)),
      reason: pick([
        "Yüzey çizik tespit edildi",
        "Renk uyumsuzluğu",
        "Tedarikçi NCR sonucu",
        "Müşteri iadesi",
        "Süreç kalitesi sorunu",
      ]),
      ncrId: maybe(0.6) ? `ncr-${rndInt(1, 28)}` : undefined,
      decision: decided ? pick(["rework","iade","fire","ozel_kabul"] as const) : undefined,
      decidedAt: decided ? dateNDaysAgo(rndInt(0, 5)) : undefined,
      decidedBy: decided ? "Kalite Müdürü" : undefined,
      status: decided ? "karar_verildi" : "karantinada",
      warehouseLocation: pick(["Karantina-A","Karantina-B","Karantina-C"]),
    });
  }
  return out;
}

export const quarantineLots = generateQuarantine();

export const productionOrders: ProductionOrder[] = [
  { id: "po-1", code: "WO-2026-1041", productCode: "GRD-1200-W", productName: "Gardırop 6 Kapaklı Beyaz", quantity: 240, startDate: dateNDaysAgo(2), dueDate: dateNDaysFromNow(5), progress: 62, status: "devam", assignedMachines: ["mch-cnc-01","mch-kb-01","mch-mtj-01"] },
  { id: "po-2", code: "WO-2026-1042", productCode: "MTF-2-X", productName: "Mutfak Üst Modül", quantity: 380, startDate: dateNDaysAgo(1), dueDate: dateNDaysFromNow(3), progress: 28, status: "devam", assignedMachines: ["mch-cnc-02","mch-kb-02","mch-mtj-02"] },
  { id: "po-3", code: "WO-2026-1043", productCode: "TVS-180-W", productName: "TV Sehpası 180 cm", quantity: 120, startDate: dateNDaysFromNow(1), dueDate: dateNDaysFromNow(8), progress: 0, status: "planlandi", assignedMachines: ["mch-cnc-01","mch-pkt-01"] },
  { id: "po-4", code: "WO-2026-1044", productCode: "YKO-3-G", productName: "Yatak Odası 3'lü Gri", quantity: 60, startDate: dateNDaysAgo(5), dueDate: dateNDaysFromNow(2), progress: 84, status: "devam", assignedMachines: ["mch-mtj-01","mch-bya-01"] },
];
