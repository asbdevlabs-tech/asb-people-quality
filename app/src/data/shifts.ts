import type { ShiftPattern, ShiftAssignment } from "@/types";
import { employees } from "./employees";
import { machines } from "./skills";
import { rnd, rndInt, maybe, pick, seedReset } from "./seed";

export const shiftPatterns: ShiftPattern[] = [
  { id: "sft-s", code: "S", name: "Sabah 08-16", startTime: "08:00", endTime: "16:00", breakMinutes: 60, color: "hsl(199, 89%, 48%)", isNight: false, weeklyHours: 40 },
  { id: "sft-a", code: "A", name: "Akşam 16-24", startTime: "16:00", endTime: "24:00", breakMinutes: 45, color: "hsl(38, 92%, 50%)", isNight: false, weeklyHours: 40 },
  { id: "sft-g", code: "G", name: "Gece 24-08", startTime: "00:00", endTime: "08:00", breakMinutes: 45, color: "hsl(258, 70%, 60%)", isNight: true, weeklyHours: 40 },
  { id: "sft-o", code: "O", name: "Ofis 09-18", startTime: "09:00", endTime: "18:00", breakMinutes: 60, color: "hsl(142, 71%, 38%)", isNight: false, weeklyHours: 45 },
  { id: "sft-h", code: "H", name: "Hafta Tatili", startTime: "00:00", endTime: "00:00", breakMinutes: 0, color: "hsl(220, 9%, 70%)", isNight: false, weeklyHours: 0 },
];

const productionDeptIds = ["dep-3","dep-4","dep-5","dep-6","dep-7","dep-2"];

function isProduction(empDeptId: string) { return productionDeptIds.includes(empDeptId); }

export function generateShiftAssignments(daysAhead = 14): ShiftAssignment[] {
  seedReset(2028);
  const out: ShiftAssignment[] = [];
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  let counter = 1;
  for (let d = -3; d < daysAhead; d++) {
    const day = new Date(start);
    day.setDate(start.getDate() + d);
    const dateStr = day.toISOString().slice(0, 10);
    const isWeekend = day.getDay() === 0 || day.getDay() === 6;

    employees.forEach((emp) => {
      if (emp.status !== "aktif" && emp.status !== "izinli") return;
      let pattern: string;
      if (isProduction(emp.departmentId)) {
        if (isWeekend) {
          pattern = maybe(0.85) ? "sft-h" : "sft-s";
        } else {
          pattern = pick(["sft-s","sft-s","sft-s","sft-a","sft-a","sft-g"] as const);
        }
      } else {
        pattern = isWeekend ? "sft-h" : "sft-o";
      }
      const sp = shiftPatterns.find((s) => s.id === pattern)!;
      const assigned = isProduction(emp.departmentId) && pattern !== "sft-h" && maybe(0.7) ? emp.defaultMachine : undefined;
      const status = d < 0
        ? maybe(0.05) ? pick(["devamsiz","raporlu"] as const) : "gerceklesti"
        : pattern === "sft-h" ? "planli" : (emp.status === "izinli" ? "izinli" : "planli");
      const warnings: string[] = [];
      if (status === "planli" && isProduction(emp.departmentId) && pattern !== "sft-h" && maybe(0.05)) {
        warnings.push("Yetkinlik uyarısı: Sertifika süresi bitmek üzere");
      }
      out.push({
        id: `shift-${counter++}`,
        employeeId: emp.id,
        employeeName: emp.fullName,
        date: dateStr,
        shiftPatternId: pattern,
        shiftCode: sp.code,
        machineId: assigned ? machines.find((m) => m.code === assigned)?.id : undefined,
        operationId: undefined,
        status,
        warnings: warnings.length ? warnings : undefined,
      });
    });
  }
  return out;
}

export const shiftAssignments = generateShiftAssignments();

export function shiftsForDate(date: string): ShiftAssignment[] {
  return shiftAssignments.filter((s) => s.date === date);
}

export function todayShifts(): ShiftAssignment[] {
  const today = new Date().toISOString().slice(0, 10);
  return shiftsForDate(today);
}
