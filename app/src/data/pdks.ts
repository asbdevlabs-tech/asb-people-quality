import type { PdksDailyRecord, PdksPunch } from "@/types";
import { employees } from "./employees";
import { rnd, rndInt, maybe, pick, seedReset } from "./seed";

function pad(n: number) { return String(n).padStart(2, "0"); }

export function generatePdksRecords(daysBack = 30): PdksDailyRecord[] {
  seedReset(2032);
  const out: PdksDailyRecord[] = [];
  const now = new Date();
  for (let d = 0; d < daysBack; d++) {
    const day = new Date(now);
    day.setDate(now.getDate() - d);
    if (day.getDay() === 0) continue;
    const dateStr = day.toISOString().slice(0, 10);
    employees.forEach((emp, idx) => {
      if (emp.status !== "aktif") return;
      const isProduction = ["dep-3","dep-4","dep-5","dep-6","dep-7","dep-2"].includes(emp.departmentId);
      const expectedStart = isProduction ? "08:00" : "09:00";
      const expectedEnd = isProduction ? "16:00" : "18:00";
      const lateMin = maybe(0.12) ? rndInt(1, 22) : 0;
      const earlyMin = maybe(0.06) ? rndInt(5, 25) : 0;
      const isAbsent = maybe(0.025);
      const isReport = !isAbsent && maybe(0.02);
      const totalMinutes = isAbsent || isReport ? 0 : (isProduction ? 480 : 540) - lateMin - earlyMin + (maybe(0.2) ? rndInt(15, 90) : 0);
      out.push({
        id: `pdks-${dateStr}-${emp.id}`,
        employeeId: emp.id,
        employeeName: emp.fullName,
        date: dateStr,
        shiftCode: isProduction ? "S" : "O",
        expectedStart,
        expectedEnd,
        firstIn: isAbsent ? undefined : `${pad(parseInt(expectedStart.slice(0,2)) + Math.floor(lateMin/60))}:${pad((parseInt(expectedStart.slice(3,5)) + lateMin) % 60)}`,
        lastOut: isAbsent ? undefined : `${pad(parseInt(expectedEnd.slice(0,2)) - Math.floor(earlyMin/60))}:${pad((60 + parseInt(expectedEnd.slice(3,5)) - earlyMin) % 60)}`,
        totalMinutes: Math.max(0, totalMinutes),
        productiveMinutes: Math.max(0, Math.round(totalMinutes * (isProduction ? 0.85 : 0.95))),
        breakMinutes: isProduction ? 60 : 60,
        lateMinutes: lateMin,
        earlyLeaveMinutes: earlyMin,
        overtimeMinutes: maybe(0.18) ? rndInt(30, 120) : 0,
        status: isAbsent ? "devamsiz" : isReport ? "raporlu" : "tam_gun",
        anomalies: lateMin > 15 ? ["15dk+ gecikme"] : undefined,
      });
    });
  }
  return out;
}

export const pdksRecords = generatePdksRecords(30);

export function pdksForDate(date: string): PdksDailyRecord[] {
  return pdksRecords.filter((p) => p.date === date);
}

export function todaysPdks(): PdksDailyRecord[] {
  return pdksForDate(new Date().toISOString().slice(0, 10));
}
