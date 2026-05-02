import type { JobRequisition, Candidate, CandidateStage } from "@/types";
import { positions, departments } from "./organization";
import { rnd, rndInt, maybe, pick, dateNDaysAgo, dateNDaysFromNow, seedReset } from "./seed";

const candFirst = ["Ali","Veli","Hasan","Mehmet","Ayşe","Fatma","Selim","Yasin","Cansu","İrem","Selin","Burcu","Ahmet","Eda","Tuğçe","Onur","Burak","Murat","Hatice","Bahar"];
const candLast = ["Yılmaz","Demir","Kaya","Şahin","Aslan","Polat","Çetin","Aydın","Doğan","Arslan","Yıldız"];

export function generateRequisitions(): JobRequisition[] {
  seedReset(2036);
  const out: JobRequisition[] = [];
  let i = 1;
  const targetPositions = positions.filter((p) => ["pos-5","pos-6","pos-7","pos-8","pos-11","pos-12","pos-15","pos-18","pos-21","pos-23"].includes(p.id));
  targetPositions.forEach((p) => {
    const dep = departments.find((d) => d.id === p.departmentId)!;
    const status = pick(["acik","acik","acik","onay_bekliyor","duraklatildi","doldu"] as const);
    const headcount = rndInt(1, 4);
    out.push({
      id: `req-${i}`,
      code: `REQ-2026-${String(i).padStart(3, "0")}`,
      title: p.title,
      departmentId: dep.id,
      departmentName: dep.name,
      positionId: p.id,
      headcount,
      filledCount: status === "doldu" ? headcount : rndInt(0, headcount - 1),
      status,
      priority: pick(["dusuk","orta","yuksek","kritik"] as const),
      reason: pick(["yeni_kadro","ayrilan_yerine","proje","sezonluk"] as const),
      openedAt: dateNDaysAgo(rndInt(5, 60)),
      targetCloseDate: dateNDaysFromNow(rndInt(5, 60)),
      hiringManagerId: "emp-0002",
      hiringManagerName: "Üretim Müdürü",
      description: `${p.title} pozisyonu için ${headcount} kişilik ekip arayışındayız.`,
      requiredSkills: p.title.includes("CNC")
        ? ["CNC Operasyonu","Teknik Resim","İSG"]
        : p.title.includes("Kalite")
          ? ["Kalite Bilinci","Hassas Ölçüm","ISO 9001"]
          : ["İSG","Takım Çalışması"],
      productionLineImpact: ["uretim","kalite"].includes(p.jobFamily) ? "Hat verimliliği etkilenebilir" : undefined,
    });
    i++;
  });
  return out;
}

export const jobRequisitions = generateRequisitions();

export function generateCandidates(): Candidate[] {
  seedReset(2037);
  const out: Candidate[] = [];
  let i = 1;
  jobRequisitions.forEach((r) => {
    const candidateCount = rndInt(3, 12);
    for (let c = 0; c < candidateCount; c++) {
      const name = `${pick(candFirst)} ${pick(candLast)}`;
      const stage: CandidateStage = pick([
        "yeni","yeni","cv_inceleme","telefon","ik_mulakat","teknik","yonetici_mulakat","teklif","ise_alindi","elendi"
      ] as const);
      out.push({
        id: `cnd-${i++}`,
        fullName: name,
        email: `${name.split(" ")[0]?.toLowerCase()}.${name.split(" ")[1]?.toLowerCase()}@mail.com`,
        phone: `+90 (${rndInt(530, 559)}) ${rndInt(100, 999)} ${rndInt(10, 99)} ${rndInt(10, 99)}`,
        city: pick(["Kayseri","İstanbul","Ankara","İzmir","Adana"]),
        source: pick(["kariyer_net","linkedin","referans","ic_aday","okul"] as const),
        appliedFor: r.id,
        appliedForTitle: r.title,
        appliedAt: dateNDaysAgo(rndInt(1, 60)),
        stage,
        cvScore: rndInt(45, 96),
        rating: maybe(0.7) ? rndInt(2, 5) : undefined,
        experienceYears: rndInt(0, 18),
        expectedSalary: rndInt(28000, 75000),
        noticePeriodDays: pick([0, 0, 15, 30, 30, 60]),
        skills: r.requiredSkills.slice(0, rndInt(1, r.requiredSkills.length)),
        notes: maybe(0.4) ? "Mobilya sektörü deneyimi mevcut" : undefined,
      });
    }
  });
  return out;
}

export const candidates = generateCandidates();
