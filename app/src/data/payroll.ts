import type { PayrollItem, PayrollRun } from "@/types";
import { employees } from "./employees";
import { rnd, rndInt, maybe, seedReset } from "./seed";

function previousMonth(offset = 0): string {
  const d = new Date();
  d.setMonth(d.getMonth() - 1 - offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function generatePayroll(): { items: PayrollItem[]; runs: PayrollRun[] } {
  seedReset(2038);
  const items: PayrollItem[] = [];
  const runs: PayrollRun[] = [];
  for (let m = 0; m < 3; m++) {
    const period = previousMonth(m);
    let totalGross = 0, totalNet = 0, totalSgk = 0, totalTax = 0;
    employees.forEach((emp) => {
      if (emp.status === "ayrildi") return;
      const overtimeHours = emp.salary.overtimeEligible && maybe(0.5) ? rndInt(2, 24) : 0;
      const overtimeAmount = Math.round(overtimeHours * (emp.salary.grossSalary / 225) * 1.5);
      const premium = emp.salary.premiumEligible && maybe(0.4) ? rndInt(1500, 6000) : 0;
      const gross = emp.salary.grossSalary + overtimeAmount + premium;
      const sgk = Math.round(gross * 0.14);
      const tax = Math.round(gross * 0.12);
      const damga = Math.round(gross * 0.0076);
      const net = gross - sgk - tax - damga;
      items.push({
        id: `pay-${period}-${emp.id}`,
        period,
        employeeId: emp.id,
        employeeName: emp.fullName,
        departmentName: emp.departmentName,
        workedDays: 22 - rndInt(0, 2),
        overtimeHours,
        components: [
          { code: "MAAS", name: "Brüt Maaş", amount: emp.salary.grossSalary, type: "kazanc", taxable: true },
          ...(overtimeHours ? [{ code: "FZM", name: "Fazla Mesai", amount: overtimeAmount, type: "kazanc" as const, taxable: true }] : []),
          ...(premium ? [{ code: "PRM", name: "Performans Primi", amount: premium, type: "kazanc" as const, taxable: true }] : []),
          { code: "SGK", name: "SGK Primi", amount: -sgk, type: "kesinti", taxable: false },
          { code: "GVR", name: "Gelir Vergisi", amount: -tax, type: "kesinti", taxable: false },
          { code: "DMG", name: "Damga Vergisi", amount: -damga, type: "kesinti", taxable: false },
        ],
        grossTotal: gross,
        netTotal: net,
        sgkPrim: sgk,
        gelirVergisi: tax,
        damgaVergisi: damga,
        status: m === 0 ? "ik_onayinda" : "odendi",
      });
      totalGross += gross;
      totalNet += net;
      totalSgk += sgk;
      totalTax += tax;
    });
    runs.push({
      id: `run-${period}`,
      period,
      status: m === 0 ? "ik_onayinda" : "odendi",
      createdAt: new Date(Date.now() - m * 30 * 86400000).toISOString(),
      approvedBy: m === 0 ? undefined : "İK Müdürü",
      approvedAt: m === 0 ? undefined : new Date(Date.now() - (m * 30 - 5) * 86400000).toISOString(),
      totalGross,
      totalNet,
      totalSgk,
      totalTax,
      employeeCount: items.filter((i) => i.period === period).length,
    });
  }
  return { items, runs };
}

const payrollData = generatePayroll();
export const payrollItems = payrollData.items;
export const payrollRuns = payrollData.runs;
