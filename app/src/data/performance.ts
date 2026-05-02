import type { PerformanceReview, Goal } from "@/types";
import { employees } from "./employees";
import { rnd, rndInt, maybe, pick, seedReset } from "./seed";

export function generatePerformance(): { reviews: PerformanceReview[]; goals: Goal[] } {
  seedReset(2035);
  const reviews: PerformanceReview[] = [];
  const goals: Goal[] = [];
  let g = 1;
  let r = 1;
  const period = "2026-Q1";
  employees.forEach((emp) => {
    if (maybe(0.85)) {
      const competency = rndInt(55, 95);
      const goalScore = rndInt(50, 100);
      const productionKpi = ["dep-3","dep-4","dep-5","dep-6","dep-7"].includes(emp.departmentId) ? rndInt(60, 100) : undefined;
      const attendance = rndInt(75, 100);
      const overall = Math.round((competency + goalScore + (productionKpi ?? competency) + attendance) / 4);
      reviews.push({
        id: `rvw-${r++}`,
        employeeId: emp.id,
        employeeName: emp.fullName,
        period,
        reviewerId: emp.managerId ?? "emp-0001",
        reviewerName: emp.managerName ?? "Yönetici",
        overallScore: overall,
        competencyScore: competency,
        goalsScore: goalScore,
        productionKpiScore: productionKpi,
        attendanceScore: attendance,
        status: pick(["yapildi","onaylandi","onaylandi","kapali"] as const),
        strengths: pick([
          "Takım çalışmasına yatkın, sorumluluk sahibi",
          "Üretim hızı ortalama üstünde, hata oranı düşük",
          "Yeni ekipmana hızlı adapte oluyor",
          "İSG ve KKD kullanımı titiz",
        ]),
        developmentAreas: pick([
          "İleri seviye ölçüm konusunda eğitim alabilir",
          "Vardiya liderliği gelişim alanı",
          "Teknik resim okuma derinleşmeli",
          "Raporlama ve dijital araç kullanımı",
        ]),
        developmentPlan: maybe(0.6) ? "2026 Q2: TKN-CNC eğitimi ve mentorluk" : undefined,
      });
      const goalCount = rndInt(2, 4);
      for (let i = 0; i < goalCount; i++) {
        const target = rndInt(60, 100);
        const actual = Math.max(0, target - rndInt(0, 30) + rndInt(0, 20));
        goals.push({
          id: `gol-${g++}`,
          employeeId: emp.id,
          period,
          title: pick([
            "Birim üretim hata oranını %2 altına düşür",
            "Vardiya verimliliğini %92 üzerine çıkar",
            "İSG kazasız gün sayısını koru",
            "Mentörlük ile 1 yeni operatör yetiştir",
            "Ürün ailesi geçişinde set-up süresini %10 düşür",
            "ERP sisteminde tüm üretim kayıtlarını anlık gir",
          ]),
          description: undefined,
          weight: rndInt(15, 30),
          targetValue: target,
          actualValue: actual,
          unit: maybe(0.5) ? "%" : "adet",
          status: pick(["devam","tamamlandi","tamamlandi","ertelendi"] as const),
          score: Math.round((actual / target) * 100),
        });
      }
    }
  });
  return { reviews, goals };
}

const perf = generatePerformance();
export const performanceReviews = perf.reviews;
export const performanceGoals = perf.goals;
