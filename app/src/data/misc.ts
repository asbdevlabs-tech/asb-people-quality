import type { AppNotification, SuccessionPlan, OffboardingCase, CareerPath } from "@/types";
import { employees } from "./employees";
import { positions } from "./organization";
import { rndInt, maybe, pick, dateNDaysAgo, dateNDaysFromNow, isoMinutesAgo, seedReset } from "./seed";

export const notifications: AppNotification[] = [
  { id: "n1", type: "warning", category: "ik", title: "5 izin talebi onayınızı bekliyor", message: "Üretim departmanına ait izin talepleri.", createdAt: isoMinutesAgo(10), read: false, link: "/hr/leaves" },
  { id: "n2", type: "danger", category: "kalite", title: "Yeni NCR açıldı: NCR-2026-0028", message: "Boya akma — Gardırop 6 Kapaklı (240 adet etkilendi).", createdAt: isoMinutesAgo(45), read: false, link: "/quality/ncr" },
  { id: "n3", type: "info", category: "isg", title: "İSG eğitim sertifikası sona eriyor", message: "12 personelin sertifika süresi 30 gün içinde dolacak.", createdAt: isoMinutesAgo(180), read: false, link: "/hr/training" },
  { id: "n4", type: "success", category: "ik", title: "Bordro hesaplama tamamlandı", message: "Önceki ay bordrosu İK onayınıza sunuldu.", createdAt: isoMinutesAgo(1440), read: true, link: "/hr/payroll" },
  { id: "n5", type: "warning", category: "uretim", title: "Vardiya çakışması tespit edildi", message: "Yarınki sabah vardiyasında 3 kişilik açık var.", createdAt: isoMinutesAgo(60), read: false, link: "/hr/shifts" },
  { id: "n6", type: "info", category: "ik", title: "AI Önerisi", message: "Son 30 gün CNC hattında %12 verim düşüşü; 2 personel için CNC İleri eğitimi öneriliyor.", createdAt: isoMinutesAgo(720), read: false, link: "/hr/training" },
];

export function generateSuccessionPlans(): SuccessionPlan[] {
  seedReset(2050);
  const critical = positions.filter((p) => ["mudur","direktor","sef"].includes(p.level));
  return critical.slice(0, 8).map((p, idx) => {
    const incumbent = employees.find((e) => e.positionTitle === p.title) ?? employees[idx]!;
    const successors = [0, 1].map(() => {
      const e = employees[rndInt(0, employees.length - 1)]!;
      return { employeeId: e.id, employeeName: e.fullName, readiness: pick(["hazir","1_yil","2_yil"] as const), rating: rndInt(70, 95) };
    });
    return {
      id: `sp-${idx + 1}`,
      positionId: p.id,
      positionTitle: p.title,
      isCritical: ["mudur","direktor"].includes(p.level),
      incumbentId: incumbent.id,
      incumbentName: incumbent.fullName,
      successors,
    };
  });
}
export const successionPlans = generateSuccessionPlans();

export function generateOffboarding(): OffboardingCase[] {
  seedReset(2051);
  return employees.filter((e) => e.status === "ayrildi").slice(0, 6).map((e, i) => ({
    id: `off-${i + 1}`,
    employeeId: e.id,
    employeeName: e.fullName,
    initiatedAt: dateNDaysAgo(rndInt(15, 90)),
    lastDay: dateNDaysAgo(rndInt(0, 30)),
    reason: pick(["istifa","istifa","isveren","emeklilik","anlasarak"] as const),
    exitInterviewDone: maybe(0.7),
    exitInterviewScore: maybe(0.7) ? rndInt(45, 95) : undefined,
    assetsReturned: maybe(0.85),
    finalSettlementDone: maybe(0.6),
    ibraSigned: maybe(0.7),
    status: pick(["devam","devam","tamamlandi"] as const),
    checklistProgress: rndInt(40, 100),
  }));
}
export const offboardingCases = generateOffboarding();

export function generateCareerPaths(): CareerPath[] {
  seedReset(2052);
  return employees.slice(0, 18).map((e, i) => ({
    id: `cp-${i + 1}`,
    employeeId: e.id,
    currentPositionId: e.positionId,
    targetPositionId: pick(positions).id,
    targetPositionTitle: pick(positions).title,
    readinessLevel: pick(["hazir","1_yil","2_yil","3_yil"] as const),
    developmentNeeds: pick([
      ["Liderlik","ERP"],
      ["Kalite Bilinci","ISO 9001"],
      ["İleri CNC","Teknik Resim"],
      ["Bütçe Yönetimi","Sunum"],
    ]),
    mentor: pick(employees.slice(0, 5).map((m) => m.fullName)),
  }));
}
export const careerPaths = generateCareerPaths();
