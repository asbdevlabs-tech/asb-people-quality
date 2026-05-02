import type { LeaveRequest, LeaveBalance, LeaveType, LeaveStatus } from "@/types";
import { employees } from "./employees";
import { rnd, rndInt, maybe, pick, dateNDaysAgo, dateNDaysFromNow, seedReset } from "./seed";

export function generateLeaveRequests(): LeaveRequest[] {
  seedReset(2030);
  const out: LeaveRequest[] = [];
  let counter = 1;
  employees.slice(0, 50).forEach((emp) => {
    const reqCount = rndInt(0, 3);
    for (let i = 0; i < reqCount; i++) {
      const type: LeaveType = pick(["yillik","yillik","yillik","mazeret","raporlu","ucretsiz"] as const);
      const offset = rndInt(-30, 25);
      const length = type === "raporlu" ? rndInt(1, 5) : type === "yillik" ? rndInt(2, 12) : rndInt(1, 3);
      const start = dateNDaysFromNow(offset);
      const end = dateNDaysFromNow(offset + length - 1);
      const status: LeaveStatus = offset < -2
        ? "onaylandi"
        : pick(["yonetici_bekliyor","ik_bekliyor","onaylandi","onaylandi","reddedildi"] as const);
      out.push({
        id: `lvr-${counter}`,
        code: `IZN-2026-${String(counter).padStart(4, "0")}`,
        employeeId: emp.id,
        employeeName: emp.fullName,
        departmentName: emp.departmentName,
        type,
        startDate: start,
        endDate: end,
        totalDays: length,
        status,
        requestedAt: dateNDaysAgo(rndInt(1, 30)),
        managerApproverId: emp.managerId,
        managerApprovedAt: status === "onaylandi" || status === "ik_bekliyor" ? dateNDaysAgo(rndInt(1, 10)) : undefined,
        hrApproverId: status === "onaylandi" ? "emp-0001" : undefined,
        hrApprovedAt: status === "onaylandi" ? dateNDaysAgo(rndInt(0, 6)) : undefined,
        reason: pick([
          "Aile ziyareti",
          "Sağlık kontrolü",
          "Tatil planı",
          "Kişisel iş",
          "Düğün katılımı",
          "Resmi işlem",
        ]),
        productionImpact: ["dep-3","dep-4","dep-5","dep-6","dep-7"].includes(emp.departmentId)
          ? {
              affectedMachines: emp.defaultMachine ? [emp.defaultMachine] : [],
              affectedOrders: maybe(0.5) ? [`SO-${rndInt(50000, 59999)}`] : [],
              backupEmployeeId: undefined,
              riskLevel: pick(["dusuk","dusuk","orta","yuksek"] as const),
              note: maybe(0.5) ? "Yedek personel atanmalı" : undefined,
            }
          : undefined,
      });
      counter++;
    }
  });
  return out;
}

export const leaveRequests = generateLeaveRequests();

export function generateLeaveBalances(): LeaveBalance[] {
  seedReset(2031);
  const year = new Date().getFullYear();
  return employees.map((emp) => {
    const yillikHak = rndInt(14, 22);
    const yillikKullanilan = rndInt(0, Math.min(yillikHak, 12));
    return {
      employeeId: emp.id,
      year,
      yillikHak,
      yillikKullanilan,
      yillikKalan: yillikHak - yillikKullanilan,
      mazeretKullanilan: rndInt(0, 4),
      raporluGun: rndInt(0, 6),
      devirGun: rndInt(0, 5),
    };
  });
}

export const leaveBalances = generateLeaveBalances();

export function getOpenLeaveRequests(): LeaveRequest[] {
  return leaveRequests.filter((l) => l.status === "yonetici_bekliyor" || l.status === "ik_bekliyor");
}
