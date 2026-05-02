// ============================================================================
// FERMAN PEOPLE & QUALITY — Mobilya Üretim/Perakende için entegre platform
// Domain modeli: HR + Quality + Production bağı
// ============================================================================

export type UserRole =
  | "admin"
  | "ik_uzmani"
  | "yonetici"
  | "vardiya_amiri"
  | "personel";

export interface User {
  id: string;
  employeeId?: string;
  email: string;
  fullName: string;
  role: UserRole;
  avatarUrl?: string;
}

// ─── ORGANIZASYON ─────────────────────────────────────────────────────────────
export interface Department {
  id: string;
  code: string;
  name: string;
  parentId?: string | null;
  managerId?: string;
  costCenter?: string;
  type: "uretim" | "ofis" | "perakende" | "depo" | "satis" | "destek";
}

export interface Position {
  id: string;
  title: string;
  departmentId: string;
  level: "saat_ucreti" | "memur" | "uzman" | "kidemli" | "sef" | "muduruyrd" | "mudur" | "direktor";
  jobFamily: "uretim" | "kalite" | "tedarik" | "bakim" | "lojistik" | "perakende" | "satis" | "ik" | "finans" | "it" | "tasarim";
}

// ─── PERSONEL / ÖZLÜK ────────────────────────────────────────────────────────
export type EmploymentStatus = "aktif" | "izinli" | "askida" | "ayrildi";
export type EmploymentType = "tam_zamanli" | "yarim_zamanli" | "stajyer" | "tasero" | "sezonluk";
export type Gender = "erkek" | "kadin" | "belirtilmedi";
export type MaritalStatus = "bekar" | "evli" | "bosanmis" | "dul";
export type EducationLevel = "ilkogretim" | "lise" | "onlisans" | "lisans" | "yuksek_lisans" | "doktora";

export interface EmergencyContact {
  fullName: string;
  relation: string;
  phone: string;
}

export interface FamilyMember {
  fullName: string;
  relation: "es" | "cocuk" | "anne" | "baba" | "diger";
  birthDate?: string;
  isDependent: boolean;
}

export interface Document {
  id: string;
  type: "kimlik" | "diploma" | "sertifika" | "saglik_raporu" | "sozlesme" | "is_kazasi" | "ibraname" | "diger";
  title: string;
  uploadedAt: string;
  expiresAt?: string;
  fileUrl?: string;
  size?: number;
  uploadedBy?: string;
}

export interface DisciplinaryAction {
  id: string;
  date: string;
  type: "ihtar" | "uyari" | "ceza" | "takdir";
  reason: string;
  decidedBy: string;
  attachmentId?: string;
}

export interface SalaryInfo {
  grossSalary: number;
  netSalary: number;
  bankIban?: string;
  bankName?: string;
  premiumEligible: boolean;
  overtimeEligible: boolean;
  costCenter?: string;
}

export interface ContractInfo {
  type: "belirsiz_sureli" | "belirli_sureli" | "kismi_sureli" | "stajyer" | "deneme";
  startDate: string;
  endDate?: string;
  trialEndsAt?: string;
  weeklyHours: number;
  workplace: string;
}

export interface Employee {
  id: string;
  registryNo: string; // Sicil no
  firstName: string;
  lastName: string;
  fullName: string;
  tcKimlik: string; // 11 hane (mock)
  birthDate: string;
  birthPlace?: string;
  gender: Gender;
  maritalStatus: MaritalStatus;
  bloodType?: string;
  nationality: string;

  // İletişim
  email: string;
  phone: string;
  mobilePhone?: string;
  address: string;
  city: string;
  district?: string;
  emergencyContact?: EmergencyContact;

  // İstihdam
  status: EmploymentStatus;
  employmentType: EmploymentType;
  startDate: string; // İşe giriş
  endDate?: string;
  positionId: string;
  positionTitle: string;
  departmentId: string;
  departmentName: string;
  managerId?: string;
  managerName?: string;
  workLocation: string; // "Kayseri Fabrika", "Kayseri Mağaza-1" vs.
  contract: ContractInfo;
  salary: SalaryInfo;
  educationLevel: EducationLevel;
  educationDetails?: string;

  // Üretim/PDKS
  nfcCardNo?: string;
  biometricId?: string;
  shiftPatternId?: string;
  defaultMachine?: string;

  // Aile / yedekler
  family: FamilyMember[];
  emergencyContacts?: EmergencyContact[];

  // Sağlık & İSG
  hasHealthReport: boolean;
  healthReportExpiresAt?: string;
  lastHealthCheckAt?: string;
  ohsTrainingValidUntil?: string;
  knownAllergies?: string;
  disability?: string;

  // Belgeler & disiplin
  documents: Document[];
  disciplinaryActions: DisciplinaryAction[];

  // Tracking
  createdAt: string;
  updatedAt: string;
  avatarUrl?: string;
  notes?: string;
}

// ─── İŞE ALIM / ATS ──────────────────────────────────────────────────────────
export type RequisitionStatus = "taslak" | "onay_bekliyor" | "acik" | "duraklatildi" | "doldu" | "iptal";

export interface JobRequisition {
  id: string;
  code: string;
  title: string;
  departmentId: string;
  departmentName: string;
  positionId: string;
  headcount: number;
  filledCount: number;
  status: RequisitionStatus;
  priority: "dusuk" | "orta" | "yuksek" | "kritik";
  reason: "yeni_kadro" | "ayrilan_yerine" | "proje" | "sezonluk";
  openedAt: string;
  targetCloseDate?: string;
  hiringManagerId: string;
  hiringManagerName: string;
  description?: string;
  requiredSkills: string[];
  productionLineImpact?: string;
}

export type CandidateStage =
  | "yeni"
  | "cv_inceleme"
  | "telefon"
  | "ik_mulakat"
  | "teknik"
  | "yonetici_mulakat"
  | "referans"
  | "teklif"
  | "ise_alindi"
  | "elendi"
  | "geri_cekildi";

export interface Candidate {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  source: "kariyer_net" | "linkedin" | "referans" | "ic_aday" | "okul" | "ajans" | "diger";
  appliedFor: string; // requisition id
  appliedForTitle: string;
  appliedAt: string;
  stage: CandidateStage;
  cvScore: number; // 0-100 (AI değerlendirme)
  rating?: number; // 1-5
  experienceYears: number;
  expectedSalary?: number;
  noticePeriodDays?: number;
  skills: string[];
  notes?: string;
  interviewerIds?: string[];
  rejectReason?: string;
}

// ─── VARDİYA / ÇALIŞMA TAKVİMİ ───────────────────────────────────────────────
export interface ShiftPattern {
  id: string;
  code: string;
  name: string; // "Sabah 08-16", "Akşam 16-24"
  startTime: string; // "08:00"
  endTime: string; // "16:00"
  breakMinutes: number;
  color: string;
  isNight: boolean;
  weeklyHours?: number;
}

export type ShiftAssignmentStatus = "planli" | "izinli" | "raporlu" | "gerceklesti" | "devamsiz" | "fazla_mesai";

export interface ShiftAssignment {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string; // YYYY-MM-DD
  shiftPatternId: string;
  shiftCode: string;
  machineId?: string;
  operationId?: string;
  status: ShiftAssignmentStatus;
  warnings?: string[]; // çakışma, yetkinlik eksik vs.
}

// ─── PDKS ────────────────────────────────────────────────────────────────────
export type PunchType = "giris" | "cikis" | "mola_baslangic" | "mola_bitis" | "yemek_baslangic" | "yemek_bitis";
export type PunchSource = "turnike" | "nfc" | "yuz_tanima" | "manuel" | "mobil";

export interface PdksPunch {
  id: string;
  employeeId: string;
  timestamp: string;
  type: PunchType;
  source: PunchSource;
  deviceId?: string;
  manuallyAddedBy?: string;
  note?: string;
}

export interface PdksDailyRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  shiftCode?: string;
  expectedStart?: string;
  expectedEnd?: string;
  firstIn?: string;
  lastOut?: string;
  totalMinutes: number; // PDKS bazlı toplam
  productiveMinutes: number; // gerçek üretim/mesai
  breakMinutes: number;
  lateMinutes: number;
  earlyLeaveMinutes: number;
  overtimeMinutes: number;
  status: "tam_gun" | "yarim_gun" | "izinli" | "raporlu" | "devamsiz" | "tatil";
  anomalies?: string[];
}

// ─── İZİN YÖNETİMİ ───────────────────────────────────────────────────────────
export type LeaveType =
  | "yillik"
  | "mazeret"
  | "ucretsiz"
  | "raporlu"
  | "evlilik"
  | "dogum"
  | "babalik"
  | "olum"
  | "is_kazasi"
  | "egitim";

export type LeaveStatus = "taslak" | "yonetici_bekliyor" | "ik_bekliyor" | "onaylandi" | "reddedildi" | "iptal";

export interface LeaveRequest {
  id: string;
  code: string;
  employeeId: string;
  employeeName: string;
  departmentName: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  totalDays: number;
  status: LeaveStatus;
  requestedAt: string;
  managerApproverId?: string;
  managerApprovedAt?: string;
  hrApproverId?: string;
  hrApprovedAt?: string;
  reason?: string;
  attachments?: string[];
  // Üretim etki analizi
  productionImpact?: {
    affectedMachines: string[];
    affectedOrders: string[];
    backupEmployeeId?: string;
    backupEmployeeName?: string;
    riskLevel: "dusuk" | "orta" | "yuksek" | "kritik";
    note?: string;
  };
}

export interface LeaveBalance {
  employeeId: string;
  year: number;
  yillikHak: number;
  yillikKullanilan: number;
  yillikKalan: number;
  mazeretKullanilan: number;
  raporluGun: number;
  devirGun: number;
}

// ─── BORDRO ─────────────────────────────────────────────────────────────────
export type PayrollStatus = "taslak" | "hesaplandi" | "ik_onayinda" | "yonetim_onayinda" | "onaylandi" | "odendi";

export interface PayrollComponent {
  code: string;
  name: string;
  amount: number;
  type: "kazanc" | "kesinti";
  taxable: boolean;
}

export interface PayrollItem {
  id: string;
  period: string; // "2026-04"
  employeeId: string;
  employeeName: string;
  departmentName: string;
  workedDays: number;
  overtimeHours: number;
  components: PayrollComponent[];
  grossTotal: number;
  netTotal: number;
  sgkPrim: number;
  gelirVergisi: number;
  damgaVergisi: number;
  status: PayrollStatus;
  bankFile?: string;
}

export interface PayrollRun {
  id: string;
  period: string;
  status: PayrollStatus;
  createdAt: string;
  approvedBy?: string;
  approvedAt?: string;
  totalGross: number;
  totalNet: number;
  totalSgk: number;
  totalTax: number;
  employeeCount: number;
}

// ─── PERFORMANS ─────────────────────────────────────────────────────────────
export interface Goal {
  id: string;
  employeeId: string;
  period: string;
  title: string;
  description?: string;
  weight: number; // 0-100
  targetValue?: number;
  actualValue?: number;
  unit?: string;
  status: "planlandi" | "devam" | "tamamlandi" | "ertelendi" | "iptal";
  score?: number; // 0-100
}

export interface PerformanceReview {
  id: string;
  employeeId: string;
  employeeName: string;
  period: string; // "2026-Q1"
  reviewerId: string;
  reviewerName: string;
  overallScore: number;
  competencyScore: number;
  goalsScore: number;
  productionKpiScore?: number;
  attendanceScore?: number;
  status: "taslak" | "yapildi" | "onaylandi" | "kapali";
  strengths?: string;
  developmentAreas?: string;
  developmentPlan?: string;
}

// ─── EĞİTİM ─────────────────────────────────────────────────────────────────
export type TrainingType = "isg" | "kalite" | "teknik" | "lider" | "uyum" | "mesleki" | "yabanci_dil";

export interface TrainingProgram {
  id: string;
  code: string;
  title: string;
  type: TrainingType;
  durationHours: number;
  isMandatory: boolean;
  validityMonths?: number;
  description?: string;
  trainerName?: string;
  format: "yuz_yuze" | "online" | "hibrit";
}

export interface TrainingSession {
  id: string;
  programId: string;
  programTitle: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  capacity: number;
  enrolled: number;
  completed: number;
  status: "planlandi" | "devam" | "tamamlandi" | "iptal";
}

export interface TrainingRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  programId: string;
  programTitle: string;
  sessionId?: string;
  status: "kayitli" | "devam" | "tamamlandi" | "basarisiz" | "iptal";
  score?: number;
  certificateUrl?: string;
  completedAt?: string;
  validUntil?: string;
}

// ─── YETKİNLİK / BECERİ MATRİSİ ─────────────────────────────────────────────
export type SkillLevel = 0 | 1 | 2 | 3 | 4; // 0=yok, 1=öğreniyor, 2=yardımla, 3=bağımsız, 4=eğitebilir

export interface Skill {
  id: string;
  code: string;
  name: string;
  category: "makine" | "operasyon" | "yazilim" | "lider" | "kalite" | "isg" | "diger";
  description?: string;
  requiresCertificate?: boolean;
  certificateValidityMonths?: number;
}

export interface CompetencyEntry {
  id: string;
  employeeId: string;
  skillId: string;
  level: SkillLevel;
  certified: boolean;
  certifiedAt?: string;
  certificateExpiresAt?: string;
  lastAssessedAt?: string;
  assessedBy?: string;
  notes?: string;
}

export interface MachineSkillRequirement {
  machineId: string;
  machineName: string;
  requiredSkillId: string;
  minLevel: SkillLevel;
  certificateRequired: boolean;
}

// ─── İSG ────────────────────────────────────────────────────────────────────
export type IncidentSeverity = "dusuk" | "orta" | "yuksek" | "kritik";

export interface OhsIncident {
  id: string;
  code: string;
  date: string;
  reportedBy: string;
  employeeId?: string;
  employeeName?: string;
  type: "is_kazasi" | "ramak_kala" | "meslek_hastaligi" | "uygunsuzluk";
  location: string;
  severity: IncidentSeverity;
  description: string;
  rootCause?: string;
  capaId?: string;
  daysOfWorkLost?: number;
  status: "acik" | "incelemede" | "duzeltildi" | "kapali";
}

export interface RiskAssessment {
  id: string;
  area: string;
  hazard: string;
  riskLevel: IncidentSeverity;
  probability: number; // 1-5
  impact: number; // 1-5
  controls: string[];
  responsibleId?: string;
  reviewDate: string;
  status: "acik" | "kapali";
}

export interface PpeIssuance {
  id: string;
  employeeId: string;
  employeeName: string;
  ppeType: string;
  issuedAt: string;
  nextRenewalAt?: string;
  signed: boolean;
}

// ─── KARİYER & YEDEKLEME ────────────────────────────────────────────────────
export interface CareerPath {
  id: string;
  employeeId: string;
  currentPositionId: string;
  targetPositionId: string;
  targetPositionTitle: string;
  readinessLevel: "hazir" | "1_yil" | "2_yil" | "3_yil";
  developmentNeeds: string[];
  mentor?: string;
}

export interface SuccessionPlan {
  id: string;
  positionId: string;
  positionTitle: string;
  isCritical: boolean;
  incumbentId: string;
  incumbentName: string;
  successors: { employeeId: string; employeeName: string; readiness: "hazir" | "1_yil" | "2_yil"; rating: number }[];
}

// ─── ÇIKIŞ YÖNETİMİ ─────────────────────────────────────────────────────────
export interface OffboardingCase {
  id: string;
  employeeId: string;
  employeeName: string;
  initiatedAt: string;
  lastDay: string;
  reason: "istifa" | "isveren" | "emeklilik" | "anlasarak" | "vefat" | "diger";
  exitInterviewDone: boolean;
  exitInterviewScore?: number;
  assetsReturned: boolean;
  finalSettlementDone: boolean;
  ibraSigned: boolean;
  status: "baslatildi" | "devam" | "tamamlandi";
  checklistProgress: number; // 0-100
}

// ─── KALİTE YÖNETİM SİSTEMİ ─────────────────────────────────────────────────
export type QcStage = "giris" | "surec" | "son" | "denetim";

export type InspectionResult = "uygun" | "uygun_degil" | "sartli" | "bekliyor";

export interface QualityInspection {
  id: string;
  code: string;
  stage: QcStage;
  date: string;
  productCode: string;
  productName: string;
  batchNo?: string;
  supplierId?: string;
  supplierName?: string;
  workOrderId?: string;
  machineId?: string;
  inspectorId: string;
  inspectorName: string;
  sampleSize: number;
  defectCount: number;
  result: InspectionResult;
  notes?: string;
  measurements?: { parameter: string; expected: string; actual: string; pass: boolean }[];
  attachments?: string[];
  controlPlanId?: string;
}

export type NonConformanceStatus = "acildi" | "incelemede" | "karantinada" | "iade" | "rework" | "fire" | "kapali";

export interface NonConformanceReport {
  id: string;
  code: string;
  date: string;
  source: "iqc" | "ipqc" | "oqc" | "saha" | "musteri" | "ic_denetim";
  productCode: string;
  productName: string;
  batchNo?: string;
  defectType: string;
  severity: IncidentSeverity;
  quantity: number;
  // Sebep analizi
  rootCause?: string;
  // Etki bağlantıları
  responsibleEmployeeId?: string;
  responsibleEmployeeName?: string;
  responsibleMachineId?: string;
  responsibleOperationId?: string;
  supplierId?: string;
  supplierName?: string;
  // CAPA / 8D
  capaId?: string;
  eightDId?: string;
  // Karar
  disposition?: "rework" | "iade" | "fire" | "ozel_kabul";
  status: NonConformanceStatus;
  cost?: number;
  description: string;
  // İK bağı
  triggersTrainingId?: string;
  competencyGapNoted?: boolean;
}

export interface CapaAction {
  id: string;
  code: string;
  ncrId?: string;
  source: "ncr" | "denetim" | "musteri" | "is_kazasi" | "iyilestirme";
  type: "duzeltici" | "onleyici";
  title: string;
  description: string;
  rootCause?: string;
  ownerId: string;
  ownerName: string;
  dueDate: string;
  status: "acik" | "devam" | "dogrulama" | "kapali";
  effectivenessVerified: boolean;
  verifiedAt?: string;
  verifiedBy?: string;
  // İK bağı
  triggersTrainingId?: string;
  triggersCompetencyReassessment?: boolean;
  affectedDepartmentId?: string;
}

export interface EightDReport {
  id: string;
  code: string;
  ncrId?: string;
  customer?: string;
  productCode: string;
  problem: string;
  d1Team: string[];
  d2Description: string;
  d3InterimAction: string;
  d4RootCause: string;
  d5PermanentAction: string;
  d6Implementation: string;
  d7Prevention: string;
  d8Recognition?: string;
  ownerId: string;
  ownerName: string;
  status: "acik" | "devam" | "dogrulama" | "kapali";
  openedAt: string;
  closedAt?: string;
}

export interface SupplierQualityScore {
  supplierId: string;
  supplierName: string;
  category: string;
  acceptanceRate: number; // %
  ncrCount: number;
  onTimeDelivery: number; // %
  averageDefectRate: number;
  totalSpend: number;
  rating: "A" | "B" | "C" | "D";
  lastAuditDate?: string;
  trend: "yukseliyor" | "stabil" | "duşuyor";
}

export interface ControlPlan {
  id: string;
  code: string;
  productCode: string;
  productName: string;
  stage: QcStage;
  parameters: {
    code: string;
    name: string;
    method: string;
    sampleFrequency: string;
    spec: string;
    tolerance: string;
    responsible: string;
  }[];
  validFrom: string;
  validTo?: string;
  version: string;
  status: "taslak" | "aktif" | "revize" | "arsiv";
}

export interface QuarantineLot {
  id: string;
  code: string;
  productCode: string;
  productName: string;
  quantity: number;
  unit: string;
  enteredAt: string;
  reason: string;
  ncrId?: string;
  decision?: "iade" | "rework" | "fire" | "ozel_kabul";
  decidedAt?: string;
  decidedBy?: string;
  status: "karantinada" | "karar_verildi" | "tahliye";
  warehouseLocation: string;
}

// ─── ÜRETİM (HR/Quality bağlantısı için) ────────────────────────────────────
export interface Machine {
  id: string;
  code: string;
  name: string;
  type: "cnc" | "kenar_band" | "presleme" | "kesim" | "boya" | "montaj" | "paketleme" | "diger";
  departmentId: string;
  status: "aktif" | "ariza" | "bakim" | "uygun_degil";
  hourlyCapacity?: number;
  requiredSkillIds?: string[];
}

export interface ProductionOperation {
  id: string;
  code: string;
  name: string;
  machineId?: string;
  standardTimeMin: number;
  requiredSkillId?: string;
  minSkillLevel?: SkillLevel;
}

export interface ProductionOrder {
  id: string;
  code: string;
  productCode: string;
  productName: string;
  quantity: number;
  startDate: string;
  dueDate: string;
  progress: number;
  status: "planlandi" | "devam" | "tamamlandi" | "ertelendi";
  assignedMachines: string[];
}

// ─── BİLDİRİM / OLAYLAR ─────────────────────────────────────────────────────
export interface AppNotification {
  id: string;
  type: "info" | "warning" | "success" | "danger";
  category: "ik" | "kalite" | "uretim" | "isg" | "sistem";
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  link?: string;
}

// ─── DASHBOARD KPI ─────────────────────────────────────────────────────────
export interface KpiCard {
  id: string;
  label: string;
  value: number | string;
  delta?: number;
  deltaLabel?: string;
  trend?: "up" | "down" | "flat";
  format?: "number" | "currency" | "percent";
  icon?: string;
  color?: "primary" | "success" | "warning" | "danger" | "info";
}
