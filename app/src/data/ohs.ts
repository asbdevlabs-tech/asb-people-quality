import type { OhsIncident, RiskAssessment, PpeIssuance } from "@/types";
import { employees } from "./employees";
import { rnd, rndInt, maybe, pick, dateNDaysAgo, dateNDaysFromNow, seedReset } from "./seed";

export function generateIncidents(): OhsIncident[] {
  seedReset(2039);
  const out: OhsIncident[] = [];
  for (let i = 0; i < 14; i++) {
    const emp = employees[rndInt(0, employees.length - 1)]!;
    const type = pick(["is_kazasi","ramak_kala","ramak_kala","uygunsuzluk"] as const);
    out.push({
      id: `ohs-${i + 1}`,
      code: `ISG-2026-${String(i + 1).padStart(3, "0")}`,
      date: dateNDaysAgo(rndInt(2, 240)),
      reportedBy: pick(["Vardiya Amiri","İSG Uzmanı","Çalışan","Bakım Sorumlusu"]),
      employeeId: emp.id,
      employeeName: emp.fullName,
      type,
      location: pick(["CNC Hat 1","Kenar Bantlama","Boyahane","Montaj Hat 2","Depo","Forklift Geçiş Bölgesi"]),
      severity: pick(["dusuk","dusuk","orta","yuksek"] as const),
      description: pick([
        "El aletinin düşmesi sonucu hafif sıyrık",
        "Forklift manevra sırasında yaya yakını - ramak kala",
        "Kesim makinası koruma kapağı sökülmüş",
        "KKD kullanılmadan boyahaneye giriş tespit edildi",
        "Bant taşıyıcıdan parça düşmesi",
      ]),
      rootCause: maybe(0.6) ? pick(["Eğitim eksikliği","Prosedür ihlali","Ekipman arızası","KKD kullanılmaması"]) : undefined,
      daysOfWorkLost: type === "is_kazasi" ? rndInt(0, 3) : 0,
      status: pick(["acik","incelemede","duzeltildi","kapali","kapali"] as const),
    });
  }
  return out;
}

export const ohsIncidents = generateIncidents();

export const riskAssessments: RiskAssessment[] = [
  { id: "ra-1", area: "Boyahane", hazard: "Solvent buharı maruziyeti", riskLevel: "yuksek", probability: 3, impact: 4, controls: ["Aspirasyon sistemi","Solvent maskesi","Periyodik ölçüm"], reviewDate: dateNDaysFromNow(60), status: "acik" },
  { id: "ra-2", area: "CNC Hattı", hazard: "El sıkıştırma riski", riskLevel: "orta", probability: 2, impact: 4, controls: ["Çift el kontrol","Eğitim"], reviewDate: dateNDaysFromNow(90), status: "acik" },
  { id: "ra-3", area: "Depo", hazard: "Forklift çarpması", riskLevel: "yuksek", probability: 3, impact: 5, controls: ["Yaya yolu","Ayna","Hız limiti"], reviewDate: dateNDaysFromNow(45), status: "acik" },
  { id: "ra-4", area: "Kesim", hazard: "Toz maruziyeti", riskLevel: "orta", probability: 4, impact: 3, controls: ["Aspirasyon","FFP2 maske"], reviewDate: dateNDaysFromNow(120), status: "acik" },
  { id: "ra-5", area: "Boyahane", hazard: "Yangın riski", riskLevel: "kritik", probability: 2, impact: 5, controls: ["Patlama korumalı ekipman","CO2 sistem","Drill testleri"], reviewDate: dateNDaysFromNow(30), status: "acik" },
];

export function generatePpe(): PpeIssuance[] {
  seedReset(2040);
  const out: PpeIssuance[] = [];
  let i = 1;
  employees.forEach((e) => {
    if (!["dep-3","dep-4","dep-5","dep-6","dep-7","dep-2","dep-9","dep-10"].includes(e.departmentId)) return;
    const types = pick([
      ["İş Ayakkabısı","Eldiven","Baret"],
      ["İş Ayakkabısı","Kulak Tıkacı","FFP2 Maske"],
      ["İş Ayakkabısı","Solvent Maske","Eldiven","Reflektif Yelek"],
      ["İş Ayakkabısı","Eldiven"],
    ]);
    types.forEach((t) => {
      out.push({
        id: `ppe-${i++}`,
        employeeId: e.id,
        employeeName: e.fullName,
        ppeType: t,
        issuedAt: dateNDaysAgo(rndInt(10, 360)),
        nextRenewalAt: dateNDaysFromNow(rndInt(-30, 180)),
        signed: maybe(0.92),
      });
    });
  });
  return out;
}

export const ppeIssuances = generatePpe();
