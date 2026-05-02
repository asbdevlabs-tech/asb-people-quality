import type { Skill, CompetencyEntry, Machine, ProductionOperation, MachineSkillRequirement, SkillLevel } from "@/types";
import { employees } from "./employees";
import { rnd, rndInt, maybe, pick, dateNDaysAgo, seedReset } from "./seed";

export const skills: Skill[] = [
  { id: "skl-cnc", code: "CNC", name: "CNC İşleme", category: "makine", requiresCertificate: true, certificateValidityMonths: 24 },
  { id: "skl-kb", code: "KB", name: "Kenar Bantlama", category: "makine" },
  { id: "skl-pres", code: "PRS", name: "Presleme", category: "makine" },
  { id: "skl-kesim", code: "KSM", name: "Panel Kesim", category: "makine", requiresCertificate: true },
  { id: "skl-mtj", code: "MTJ", name: "Mobilya Montajı", category: "operasyon" },
  { id: "skl-bya", code: "BYA", name: "Boyahane Operasyonu", category: "makine", requiresCertificate: true, certificateValidityMonths: 12 },
  { id: "skl-pkt", code: "PKT", name: "Paketleme", category: "operasyon" },
  { id: "skl-frk", code: "FRK", name: "Forklift Kullanımı", category: "makine", requiresCertificate: true, certificateValidityMonths: 60 },
  { id: "skl-isg", code: "ISG", name: "İSG Temel Eğitim", category: "isg", requiresCertificate: true, certificateValidityMonths: 36 },
  { id: "skl-kalite", code: "KLT", name: "Kalite Kontrol", category: "kalite" },
  { id: "skl-olcum", code: "OLC", name: "Hassas Ölçüm", category: "kalite" },
  { id: "skl-okm", code: "OKM", name: "Okuma & Teknik Resim", category: "operasyon" },
  { id: "skl-lider", code: "LDR", name: "Takım Liderliği", category: "lider" },
  { id: "skl-erp", code: "ERP", name: "ERP Kullanımı", category: "yazilim" },
  { id: "skl-bakim", code: "BKM", name: "Mekanik Bakım", category: "operasyon" },
];

export const machines: Machine[] = [
  { id: "mch-cnc-01", code: "CNC-01", name: "CNC İşlem Merkezi #1", type: "cnc", departmentId: "dep-3", status: "aktif", hourlyCapacity: 45, requiredSkillIds: ["skl-cnc","skl-isg","skl-okm"] },
  { id: "mch-cnc-02", code: "CNC-02", name: "CNC İşlem Merkezi #2", type: "cnc", departmentId: "dep-3", status: "aktif", hourlyCapacity: 45, requiredSkillIds: ["skl-cnc","skl-isg","skl-okm"] },
  { id: "mch-cnc-03", code: "CNC-03", name: "CNC İşlem Merkezi #3", type: "cnc", departmentId: "dep-3", status: "bakim", hourlyCapacity: 45, requiredSkillIds: ["skl-cnc","skl-isg"] },
  { id: "mch-kb-01", code: "KB-01", name: "Kenar Bantlama #1", type: "kenar_band", departmentId: "dep-4", status: "aktif", hourlyCapacity: 60, requiredSkillIds: ["skl-kb","skl-isg"] },
  { id: "mch-kb-02", code: "KB-02", name: "Kenar Bantlama #2", type: "kenar_band", departmentId: "dep-4", status: "aktif", hourlyCapacity: 60, requiredSkillIds: ["skl-kb","skl-isg"] },
  { id: "mch-prs-01", code: "PRS-01", name: "Presleme Hattı", type: "presleme", departmentId: "dep-2", status: "aktif", requiredSkillIds: ["skl-pres","skl-isg"] },
  { id: "mch-ksm-01", code: "KSM-01", name: "Panel Ebatlama #1", type: "kesim", departmentId: "dep-2", status: "aktif", requiredSkillIds: ["skl-kesim","skl-okm","skl-isg"] },
  { id: "mch-mtj-01", code: "MTJ-01", name: "Montaj Hattı #1", type: "montaj", departmentId: "dep-5", status: "aktif", requiredSkillIds: ["skl-mtj","skl-okm"] },
  { id: "mch-mtj-02", code: "MTJ-02", name: "Montaj Hattı #2", type: "montaj", departmentId: "dep-5", status: "aktif", requiredSkillIds: ["skl-mtj","skl-okm"] },
  { id: "mch-bya-01", code: "BYA-01", name: "Boyahane Kabini #1", type: "boya", departmentId: "dep-6", status: "aktif", requiredSkillIds: ["skl-bya","skl-isg"] },
  { id: "mch-bya-02", code: "BYA-02", name: "Boyahane Kabini #2", type: "boya", departmentId: "dep-6", status: "aktif", requiredSkillIds: ["skl-bya","skl-isg"] },
  { id: "mch-pkt-01", code: "PKT-01", name: "Paketleme Hattı #1", type: "paketleme", departmentId: "dep-7", status: "aktif", requiredSkillIds: ["skl-pkt"] },
  { id: "mch-pkt-02", code: "PKT-02", name: "Paketleme Hattı #2", type: "paketleme", departmentId: "dep-7", status: "aktif", requiredSkillIds: ["skl-pkt"] },
];

export const operations: ProductionOperation[] = [
  { id: "op-1", code: "OP-CNC-A", name: "CNC İşleme - A Tipi Modül", machineId: "mch-cnc-01", standardTimeMin: 18, requiredSkillId: "skl-cnc", minSkillLevel: 2 },
  { id: "op-2", code: "OP-CNC-B", name: "CNC İşleme - B Tipi Modül", machineId: "mch-cnc-02", standardTimeMin: 22, requiredSkillId: "skl-cnc", minSkillLevel: 3 },
  { id: "op-3", code: "OP-KB-A", name: "Kenar Bantlama - Düz", machineId: "mch-kb-01", standardTimeMin: 8, requiredSkillId: "skl-kb", minSkillLevel: 2 },
  { id: "op-4", code: "OP-MTJ-A", name: "Gardırop Montajı", machineId: "mch-mtj-01", standardTimeMin: 35, requiredSkillId: "skl-mtj", minSkillLevel: 2 },
  { id: "op-5", code: "OP-BYA-A", name: "Mat Boyama", machineId: "mch-bya-01", standardTimeMin: 25, requiredSkillId: "skl-bya", minSkillLevel: 2 },
];

export const machineSkillRequirements: MachineSkillRequirement[] = machines.flatMap((m) =>
  (m.requiredSkillIds ?? []).map((sid) => ({
    machineId: m.id,
    machineName: m.name,
    requiredSkillId: sid,
    minLevel: 2 as SkillLevel,
    certificateRequired: skills.find((s) => s.id === sid)?.requiresCertificate ?? false,
  }))
);

function bestSkillsFor(positionTitle: string): string[] {
  const t = positionTitle.toLowerCase();
  if (t.includes("cnc")) return ["skl-cnc","skl-okm","skl-isg","skl-erp"];
  if (t.includes("kenar")) return ["skl-kb","skl-isg"];
  if (t.includes("montaj")) return ["skl-mtj","skl-okm","skl-isg"];
  if (t.includes("boya")) return ["skl-bya","skl-isg"];
  if (t.includes("paket")) return ["skl-pkt","skl-isg"];
  if (t.includes("forklift")) return ["skl-frk","skl-isg"];
  if (t.includes("kalite")) return ["skl-kalite","skl-olcum","skl-okm","skl-erp"];
  if (t.includes("bakım")) return ["skl-bakim","skl-isg"];
  if (t.includes("vardiya")) return ["skl-cnc","skl-mtj","skl-isg","skl-lider","skl-erp"];
  if (t.includes("müdür") || t.includes("şef")) return ["skl-lider","skl-erp","skl-isg"];
  return ["skl-isg"];
}

export function generateCompetencies(): CompetencyEntry[] {
  seedReset(2027);
  const out: CompetencyEntry[] = [];
  let counter = 1;
  employees.forEach((emp) => {
    const relevant = bestSkillsFor(emp.positionTitle);
    const allSkills = [...new Set([...relevant, ...skills.filter(() => maybe(0.15)).map((s) => s.id)])];
    allSkills.forEach((sid) => {
      const skl = skills.find((s) => s.id === sid)!;
      const isPrimary = relevant.includes(sid);
      const level = (isPrimary
        ? pick([2, 3, 3, 3, 4] as const)
        : pick([0, 1, 2, 2] as const)) as SkillLevel;
      const certified = level >= 2 && (skl.requiresCertificate ?? false) && maybe(0.7);
      out.push({
        id: `cmp-${counter++}`,
        employeeId: emp.id,
        skillId: sid,
        level,
        certified,
        certifiedAt: certified ? dateNDaysAgo(rndInt(30, 720)) : undefined,
        certificateExpiresAt: certified && skl.certificateValidityMonths
          ? new Date(Date.now() + (rndInt(-30, skl.certificateValidityMonths * 30)) * 86400000).toISOString().slice(0, 10)
          : undefined,
        lastAssessedAt: dateNDaysAgo(rndInt(30, 360)),
        assessedBy: "Üretim Şefi",
      });
    });
  });
  return out;
}

export const competencies: CompetencyEntry[] = generateCompetencies();

export function getEmployeeSkills(empId: string): (CompetencyEntry & { skill: Skill })[] {
  return competencies
    .filter((c) => c.employeeId === empId)
    .map((c) => ({ ...c, skill: skills.find((s) => s.id === c.skillId)! }));
}

export function getEligibleEmployeesForMachine(machineId: string): { employeeId: string; employeeName: string; score: number; details: string }[] {
  const machine = machines.find((m) => m.id === machineId);
  if (!machine) return [];
  const required = machine.requiredSkillIds ?? [];
  return employees
    .filter((e) => e.status === "aktif")
    .map((e) => {
      const empSkills = competencies.filter((c) => c.employeeId === e.id);
      let score = 0;
      let missing: string[] = [];
      let pass = true;
      required.forEach((rsid) => {
        const sk = empSkills.find((s) => s.skillId === rsid);
        const skl = skills.find((s) => s.id === rsid);
        if (!sk || sk.level < 2) {
          pass = false;
          missing.push(skl?.name ?? "?");
        } else {
          score += sk.level * 25;
          if ((skl?.requiresCertificate ?? false) && !sk.certified) {
            pass = false;
            missing.push(`${skl?.name} sertifikası eksik`);
          }
        }
      });
      const finalScore = pass ? Math.min(100, Math.round(score / Math.max(1, required.length))) : 0;
      return { employeeId: e.id, employeeName: e.fullName, score: finalScore, details: pass ? "Uygun" : `Eksik: ${missing.join(", ")}` };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
}
