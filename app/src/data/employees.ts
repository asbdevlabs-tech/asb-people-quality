import type { Employee, Document } from "@/types";
import { departments, positions } from "./organization";
import { rnd, rndInt, pick, maybe, dateNDaysAgo, seedReset } from "./seed";

const firstNamesM = ["Ahmet","Mehmet","Mustafa","Ali","Hasan","Hüseyin","İbrahim","Murat","Emre","Burak","Serkan","Tolga","Yunus","Kemal","Recep","Fatih","Yusuf","Onur","Ozan","Selim","Berk","Cem","Erdem","Kaan","Volkan","Eren","Halil","Okan","Furkan","Caner"];
const firstNamesF = ["Ayşe","Fatma","Hatice","Zeynep","Elif","Emine","Merve","Esra","Sevgi","Pınar","Nuray","Tuğba","Selin","Büşra","Ceren","Derya","Gül","Hande","Seda","Yasemin","Ebru","Aslı","Aysel","Burcu","Damla","Funda","Gökçe","İrem","Melek","Sibel"];
const lastNames = ["Yılmaz","Kaya","Demir","Çelik","Şahin","Yıldız","Yıldırım","Öztürk","Aydın","Özdemir","Arslan","Doğan","Kılıç","Aslan","Çetin","Kara","Koç","Kurt","Özkan","Şimşek","Polat","Erdoğan","Korkmaz","Aksoy","Çakır","Yalçın","Acar","Bulut","Güneş","Tekin","Ergin","Ateş","Sezer","Karakaya","Atalay"];

const cities = ["Kayseri","İstanbul","Ankara","İzmir","Bursa","Konya","Antalya","Adana","Gaziantep","Eskişehir","Sakarya","Mersin"];
const districts: Record<string, string[]> = {
  "Kayseri": ["Melikgazi","Kocasinan","Talas","Hacılar","İncesu"],
  "İstanbul": ["Kadıköy","Üsküdar","Beşiktaş","Şişli","Maltepe","Bakırköy","Pendik"],
  "Ankara": ["Çankaya","Yenimahalle","Keçiören","Mamak","Etimesgut"],
};

const workLocations = [
  "Kayseri Fabrika",
  "Kayseri Fabrika",
  "Kayseri Fabrika",
  "Kayseri Fabrika",
  "İstanbul Mağaza-1",
  "İstanbul Mağaza-2",
  "Ankara Mağaza-1",
  "İzmir Mağaza-1",
  "Bursa Mağaza-1",
  "Genel Müdürlük (İstanbul)",
];

const machines = ["CNC-01","CNC-02","CNC-03","KB-01","KB-02","MTJ-01","MTJ-02","MTJ-03","BY-01","BY-02","PKT-01","PKT-02"];

function tcKimlik(): string {
  let s = String(rndInt(10000000000, 99999999999));
  if (s.length < 11) s = s.padStart(11, "0");
  return s;
}

function birthDate(minAge = 22, maxAge = 58): string {
  const age = rndInt(minAge, maxAge);
  const today = new Date();
  const d = new Date(today.getFullYear() - age, rndInt(0, 11), rndInt(1, 28));
  return d.toISOString().slice(0, 10);
}

function maybeFutureDate(prob: number, minDays: number, maxDays: number): string | undefined {
  if (!maybe(prob)) return undefined;
  const days = rndInt(minDays, maxDays);
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function makeDocs(empId: string): Document[] {
  const docs: Document[] = [];
  docs.push({
    id: `${empId}-doc-1`,
    type: "kimlik",
    title: "Kimlik Fotokopisi",
    uploadedAt: dateNDaysAgo(rndInt(60, 1000)),
  });
  docs.push({
    id: `${empId}-doc-2`,
    type: "sozlesme",
    title: "İş Sözleşmesi",
    uploadedAt: dateNDaysAgo(rndInt(60, 1000)),
  });
  if (maybe(0.6)) {
    docs.push({
      id: `${empId}-doc-3`,
      type: "diploma",
      title: "Diploma / Mezuniyet Belgesi",
      uploadedAt: dateNDaysAgo(rndInt(60, 1000)),
    });
  }
  if (maybe(0.4)) {
    docs.push({
      id: `${empId}-doc-4`,
      type: "saglik_raporu",
      title: "Periyodik Sağlık Raporu",
      uploadedAt: dateNDaysAgo(rndInt(60, 360)),
      expiresAt: maybeFutureDate(1, -30, 360),
    });
  }
  if (maybe(0.3)) {
    docs.push({
      id: `${empId}-doc-5`,
      type: "sertifika",
      title: "İSG Eğitim Sertifikası",
      uploadedAt: dateNDaysAgo(rndInt(60, 720)),
      expiresAt: maybeFutureDate(1, -10, 720),
    });
  }
  return docs;
}

export function generateEmployees(count = 64): Employee[] {
  seedReset(2026);
  const out: Employee[] = [];
  for (let i = 0; i < count; i++) {
    const isFemale = maybe(0.32);
    const first = isFemale ? pick(firstNamesF) : pick(firstNamesM);
    const last = pick(lastNames);
    const fullName = `${first} ${last}`;
    const pos = pick(positions);
    const dep = departments.find((d) => d.id === pos.departmentId)!;
    const startDate = dateNDaysAgo(rndInt(30, 365 * 8));
    const city = pick(cities);
    const dist = (districts[city] ?? ["Merkez"]);
    const isProduction = ["uretim","kalite","bakim","lojistik"].includes(pos.jobFamily);
    const baseSalary = pos.level === "direktor" ? rndInt(180000, 350000)
      : pos.level === "mudur" ? rndInt(90000, 160000)
      : pos.level === "muduruyrd" ? rndInt(70000, 110000)
      : pos.level === "sef" ? rndInt(45000, 70000)
      : pos.level === "kidemli" ? rndInt(45000, 70000)
      : pos.level === "uzman" ? rndInt(35000, 60000)
      : pos.level === "memur" ? rndInt(28000, 38000)
      : rndInt(22500, 32000);
    const id = `emp-${String(i + 1).padStart(4, "0")}`;
    const status = i < 3 ? "aktif" : maybe(0.94) ? "aktif" : pick(["izinli","askida","ayrildi"] as const);

    out.push({
      id,
      registryNo: String(20000 + i),
      firstName: first,
      lastName: last,
      fullName,
      tcKimlik: tcKimlik(),
      birthDate: birthDate(),
      birthPlace: city,
      gender: isFemale ? "kadin" : "erkek",
      maritalStatus: pick(["bekar","evli","evli","evli","bosanmis"] as const),
      bloodType: pick(["A Rh+","A Rh-","B Rh+","B Rh-","AB Rh+","AB Rh-","0 Rh+","0 Rh-"] as const),
      nationality: "Türkiye",
      email: `${first.toLowerCase().replace(/ı/g,"i").replace(/ö/g,"o").replace(/ü/g,"u").replace(/ş/g,"s").replace(/ç/g,"c").replace(/ğ/g,"g")}.${last.toLowerCase().replace(/ı/g,"i").replace(/ö/g,"o").replace(/ü/g,"u").replace(/ş/g,"s").replace(/ç/g,"c").replace(/ğ/g,"g")}@asbyazilim.com`,
      phone: `+90 (${rndInt(530, 559)}) ${rndInt(100, 999)} ${rndInt(10, 99)} ${rndInt(10, 99)}`,
      mobilePhone: `+90 (${rndInt(530, 559)}) ${rndInt(100, 999)} ${rndInt(10, 99)} ${rndInt(10, 99)}`,
      address: `${pick(dist)} Mah. ${pick(["Atatürk","Cumhuriyet","Mevlana","Yıldız","Sanayi"])} Cad. No: ${rndInt(1, 200)}`,
      city,
      district: pick(dist),
      emergencyContact: {
        fullName: `${pick([...firstNamesM, ...firstNamesF])} ${last}`,
        relation: pick(["Eş","Kardeş","Anne","Baba"]),
        phone: `+90 (${rndInt(530, 559)}) ${rndInt(100, 999)} ${rndInt(10, 99)} ${rndInt(10, 99)}`,
      },
      status,
      employmentType: pick(["tam_zamanli","tam_zamanli","tam_zamanli","yarim_zamanli","stajyer","tasero"] as const),
      startDate,
      positionId: pos.id,
      positionTitle: pos.title,
      departmentId: dep.id,
      departmentName: dep.name,
      managerId: undefined,
      workLocation: isProduction ? "Kayseri Fabrika" : pick(workLocations),
      contract: {
        type: pick(["belirsiz_sureli","belirsiz_sureli","belirli_sureli","stajyer"] as const),
        startDate,
        weeklyHours: pos.level === "saat_ucreti" ? 45 : 45,
        workplace: isProduction ? "Kayseri Fabrika" : pick(workLocations),
      },
      salary: {
        grossSalary: baseSalary,
        netSalary: Math.round(baseSalary * 0.72),
        bankIban: `TR${rndInt(10, 99)} ${rndInt(1000, 9999)} ${rndInt(1000, 9999)} ${rndInt(1000, 9999)} ${rndInt(1000, 9999)} ${rndInt(1000, 9999)} ${rndInt(10, 99)}`,
        bankName: pick(["Garanti BBVA","İş Bankası","Akbank","Yapı Kredi","Ziraat","DenizBank"]),
        premiumEligible: pos.level !== "saat_ucreti",
        overtimeEligible: pos.level === "saat_ucreti" || pos.level === "memur",
        costCenter: dep.costCenter,
      },
      educationLevel: pos.level === "saat_ucreti" ? pick(["ilkogretim","lise","lise","onlisans"] as const)
        : pos.level === "memur" ? pick(["lise","onlisans","lisans"] as const)
        : pick(["lisans","lisans","yuksek_lisans"] as const),
      educationDetails: pos.level === "saat_ucreti"
        ? pick(["Endüstri Meslek Lisesi - Mobilya","Anadolu Teknik Lisesi - Ahşap Teknolojisi","Genel Lise"])
        : pick(["Endüstri Mühendisliği","Makine Mühendisliği","Tasarım","İktisat","İşletme","İK Yönetimi","Kalite Yönetimi"]),
      nfcCardNo: isProduction ? `NFC-${String(10000 + i)}` : undefined,
      biometricId: isProduction ? `BIO-${String(20000 + i)}` : undefined,
      defaultMachine: isProduction && maybe(0.6) ? pick(machines) : undefined,
      family: maybe(0.55) ? [
        { fullName: `${pick(isFemale ? firstNamesM : firstNamesF)} ${last}`, relation: "es", isDependent: false },
        ...(maybe(0.6) ? [{ fullName: `${pick([...firstNamesM, ...firstNamesF])} ${last}`, relation: "cocuk" as const, birthDate: dateNDaysAgo(rndInt(365, 365 * 18)), isDependent: true }] : []),
      ] : [],
      hasHealthReport: maybe(0.85),
      healthReportExpiresAt: maybeFutureDate(0.7, -10, 360),
      lastHealthCheckAt: dateNDaysAgo(rndInt(30, 720)),
      ohsTrainingValidUntil: maybeFutureDate(0.85, -5, 365),
      documents: makeDocs(id),
      disciplinaryActions: maybe(0.07) ? [
        {
          id: `${id}-disp-1`,
          date: dateNDaysAgo(rndInt(30, 540)),
          type: pick(["ihtar","uyari"] as const),
          reason: pick(["Geç kalma","Devamsızlık","KKD kullanmama","Vardiya değişimi bildirmeme"]),
          decidedBy: "İK Müdürü",
        },
      ] : [],
      createdAt: dateNDaysAgo(rndInt(30, 365 * 8)),
      updatedAt: dateNDaysAgo(rndInt(0, 30)),
    });
  }

  // Manager linking — pick by department managers
  const managerByDept: Record<string, string> = {};
  out.forEach((e) => {
    if ((e.positionTitle.includes("Müdür") || e.positionTitle.includes("Şef")) && !managerByDept[e.departmentId]) {
      managerByDept[e.departmentId] = e.id;
    }
  });
  out.forEach((e) => {
    const m = managerByDept[e.departmentId];
    if (m && m !== e.id) {
      e.managerId = m;
      e.managerName = out.find((x) => x.id === m)?.fullName;
    }
  });

  return out;
}

export const employees = generateEmployees(64);
