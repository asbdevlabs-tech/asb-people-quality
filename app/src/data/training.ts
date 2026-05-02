import type { TrainingProgram, TrainingSession, TrainingRecord } from "@/types";
import { employees } from "./employees";
import { rnd, rndInt, maybe, pick, dateNDaysAgo, dateNDaysFromNow, seedReset } from "./seed";

export const trainingPrograms: TrainingProgram[] = [
  { id: "trn-1", code: "ISG-T", title: "İSG Temel Eğitim", type: "isg", durationHours: 8, isMandatory: true, validityMonths: 36, format: "yuz_yuze", description: "Tüm personel için zorunlu" },
  { id: "trn-2", code: "ISG-Y", title: "Yüksekte Çalışma", type: "isg", durationHours: 4, isMandatory: false, validityMonths: 12, format: "yuz_yuze" },
  { id: "trn-3", code: "ISG-FRK", title: "Forklift Operatörü Sertifikası", type: "isg", durationHours: 16, isMandatory: false, validityMonths: 60, format: "yuz_yuze" },
  { id: "trn-4", code: "KLT-101", title: "Kalite Bilinci ve Standartlar", type: "kalite", durationHours: 6, isMandatory: true, validityMonths: 24, format: "hibrit" },
  { id: "trn-5", code: "KLT-NCR", title: "Uygunsuzluk Yönetimi & 8D", type: "kalite", durationHours: 8, isMandatory: false, validityMonths: 24, format: "yuz_yuze" },
  { id: "trn-6", code: "TKN-CNC", title: "CNC İleri Operatör", type: "teknik", durationHours: 24, isMandatory: false, validityMonths: 24, format: "yuz_yuze" },
  { id: "trn-7", code: "TKN-BYA", title: "Boyahane Güvenli Çalışma", type: "teknik", durationHours: 8, isMandatory: false, validityMonths: 12, format: "yuz_yuze" },
  { id: "trn-8", code: "LDR-1", title: "Vardiya Liderliği", type: "lider", durationHours: 12, isMandatory: false, format: "hibrit" },
  { id: "trn-9", code: "UYM-Y", title: "Yeni İşe Başlayan Oryantasyon", type: "uyum", durationHours: 4, isMandatory: true, format: "yuz_yuze" },
  { id: "trn-10", code: "MSL-MOB", title: "Mobilya Üretim Süreçleri", type: "mesleki", durationHours: 16, isMandatory: false, format: "yuz_yuze" },
];

export function generateTrainingSessions(): TrainingSession[] {
  seedReset(2033);
  const out: TrainingSession[] = [];
  let counter = 1;
  trainingPrograms.forEach((p) => {
    const past = rndInt(1, 3);
    const upcoming = rndInt(0, 2);
    for (let i = 0; i < past; i++) {
      const cap = rndInt(15, 30);
      out.push({
        id: `trs-${counter++}`,
        programId: p.id,
        programTitle: p.title,
        date: dateNDaysAgo(rndInt(15, 365)),
        startTime: "09:00",
        endTime: `${9 + Math.min(8, p.durationHours)}:00`,
        location: pick(["Eğitim Salonu A", "Eğitim Salonu B", "Online (MS Teams)", "Üretim Sahası"]),
        capacity: cap,
        enrolled: rndInt(Math.round(cap * 0.6), cap),
        completed: rndInt(Math.round(cap * 0.5), cap),
        status: "tamamlandi",
      });
    }
    for (let i = 0; i < upcoming; i++) {
      const cap = rndInt(15, 30);
      out.push({
        id: `trs-${counter++}`,
        programId: p.id,
        programTitle: p.title,
        date: dateNDaysFromNow(rndInt(2, 60)),
        startTime: "09:00",
        endTime: `${9 + Math.min(8, p.durationHours)}:00`,
        location: pick(["Eğitim Salonu A", "Eğitim Salonu B", "Online (MS Teams)"]),
        capacity: cap,
        enrolled: rndInt(0, Math.round(cap * 0.7)),
        completed: 0,
        status: "planlandi",
      });
    }
  });
  return out;
}

export const trainingSessions = generateTrainingSessions();

export function generateTrainingRecords(): TrainingRecord[] {
  seedReset(2034);
  const out: TrainingRecord[] = [];
  let counter = 1;
  employees.forEach((emp) => {
    const programIds = trainingPrograms.filter(() => maybe(0.4)).map((p) => p.id);
    if (!programIds.includes("trn-1")) programIds.push("trn-1"); // ISG zorunlu
    programIds.forEach((pid) => {
      const program = trainingPrograms.find((p) => p.id === pid)!;
      const status = maybe(0.85) ? "tamamlandi" : pick(["devam","kayitli","basarisiz"] as const);
      out.push({
        id: `trc-${counter++}`,
        employeeId: emp.id,
        employeeName: emp.fullName,
        programId: pid,
        programTitle: program.title,
        status,
        score: status === "tamamlandi" ? rndInt(70, 100) : undefined,
        completedAt: status === "tamamlandi" ? dateNDaysAgo(rndInt(30, 720)) : undefined,
        validUntil: status === "tamamlandi" && program.validityMonths
          ? new Date(Date.now() + (rndInt(-30, program.validityMonths * 30)) * 86400000).toISOString().slice(0, 10)
          : undefined,
      });
    });
  });
  return out;
}

export const trainingRecords = generateTrainingRecords();
