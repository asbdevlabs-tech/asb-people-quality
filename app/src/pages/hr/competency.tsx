import * as React from "react";
import { Search, Filter, Download, BadgeCheck, AlertTriangle, Cog, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { KpiCard } from "@/components/shared/kpi-card";
import { competencies, skills, employees, machines, getEligibleEmployeesForMachine } from "@/data";
import { cn } from "@/lib/utils";
import type { SkillLevel } from "@/types";

const levelColor = (lvl: SkillLevel) =>
  lvl === 0 ? "bg-muted/40 text-muted-foreground/40 border-border" :
  lvl === 1 ? "bg-orange-100 text-orange-800 border-orange-200" :
  lvl === 2 ? "bg-blue-100 text-blue-800 border-blue-200" :
  lvl === 3 ? "bg-success/15 text-success border-success/30" :
              "bg-emerald-200 text-emerald-900 border-emerald-300 ring-1 ring-emerald-400";

const levelLabels = ["—", "Öğreniyor", "Yardımla", "Bağımsız", "Eğitebilir"];

export function CompetencyPage() {
  const [search, setSearch] = React.useState("");
  const [skillCat, setSkillCat] = React.useState("all");
  const [dept, setDept] = React.useState("all");

  const filteredEmployees = React.useMemo(() => {
    const q = search.trim().toLocaleLowerCase("tr");
    return employees.filter((e) => {
      if (e.status === "ayrildi") return false;
      if (q && !e.fullName.toLocaleLowerCase("tr").includes(q)) return false;
      if (dept !== "all" && e.departmentId !== dept) return false;
      return true;
    }).slice(0, 25);
  }, [search, dept]);

  const filteredSkills = React.useMemo(() => {
    if (skillCat === "all") return skills;
    return skills.filter((s) => s.category === skillCat);
  }, [skillCat]);

  function getLevel(empId: string, skillId: string): { lvl: SkillLevel; certified: boolean; expiringSoon: boolean } {
    const c = competencies.find((c) => c.employeeId === empId && c.skillId === skillId);
    if (!c) return { lvl: 0, certified: false, expiringSoon: false };
    const expiringSoon = !!(c.certificateExpiresAt && new Date(c.certificateExpiresAt).getTime() - Date.now() < 30 * 86400000);
    return { lvl: c.level, certified: c.certified, expiringSoon };
  }

  // Aggregate
  const totalCells = filteredEmployees.length * filteredSkills.length;
  const proficient = filteredEmployees.flatMap((e) => filteredSkills.map((s) => getLevel(e.id, s.id))).filter((l) => l.lvl >= 2).length;
  const certifiedCount = competencies.filter((c) => c.certified).length;
  const expiringSoon = competencies.filter((c) => c.certified && c.certificateExpiresAt && new Date(c.certificateExpiresAt).getTime() - Date.now() < 60 * 86400000).length;

  return (
    <div>
      <PageHeader
        title="Yetkinlik & Beceri Matrisi"
        description="Personelin makine ve operasyon yetkinliklerini görsel matriste izleyin."
        breadcrumbs={[{ label: "İK", to: "/hr" }, { label: "Yetkinlik Matrisi" }]}
        actions={
          <>
            <Button variant="outline" size="sm"><Download className="h-4 w-4" /> Excel</Button>
            <Button size="sm">Yeni Yetkinlik Tanımı</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <KpiCard label="Toplam Yetkinlik" value={skills.length} icon={<Sparkles className="h-4 w-4" />} variant="primary" />
        <KpiCard label="Yetkin Kayıt" value={proficient} icon={<BadgeCheck className="h-4 w-4" />} hint={`${Math.round((proficient / Math.max(1, totalCells)) * 100)}% ortalama doluluk`} variant="success" />
        <KpiCard label="Sertifikalı" value={certifiedCount} icon={<BadgeCheck className="h-4 w-4" />} variant="info" />
        <KpiCard label="Süresi Yaklaşan" value={expiringSoon} icon={<AlertTriangle className="h-4 w-4" />} variant="warning" hint="60 gün içinde dolacak" />
      </div>

      <Tabs defaultValue="matris">
        <TabsList>
          <TabsTrigger value="matris">Beceri Matrisi</TabsTrigger>
          <TabsTrigger value="makine">Makine Atamaları</TabsTrigger>
          <TabsTrigger value="bosluklar">Yetkinlik Boşlukları</TabsTrigger>
        </TabsList>

        <TabsContent value="matris">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <CardTitle>Personel × Yetkinlik</CardTitle>
                  <CardDescription>Renk yoğunluğu = seviye. Sertifika ✓ ile gösterilir.</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      type="search"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Personel ara..."
                      className="h-9 w-56 rounded-md border border-input bg-card pl-9 pr-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>
                  <Select value={skillCat} onChange={(e) => setSkillCat(e.target.value)}>
                    <option value="all">Tüm Kategoriler</option>
                    <option value="makine">Makine</option>
                    <option value="operasyon">Operasyon</option>
                    <option value="kalite">Kalite</option>
                    <option value="isg">İSG</option>
                    <option value="lider">Liderlik</option>
                    <option value="yazilim">Yazılım</option>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="border-separate border-spacing-0 w-full">
                  <thead>
                    <tr>
                      <th className="sticky left-0 bg-card z-10 border-b border-r border-border p-3 text-left text-[11px] uppercase tracking-wider text-muted-foreground font-medium min-w-[220px]">Personel</th>
                      {filteredSkills.map((s) => (
                        <th
                          key={s.id}
                          className="border-b border-border p-1 text-center"
                          style={{ minWidth: 64, width: 64 }}
                        >
                          <div className="text-[10px] font-medium text-muted-foreground writing-mode-vertical px-1 py-2 inline-block whitespace-nowrap" title={s.name}
                               style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", height: 110 }}>
                            {s.name}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEmployees.map((emp) => (
                      <tr key={emp.id} className="hover:bg-muted/20">
                        <td className="sticky left-0 bg-card z-10 border-b border-r border-border p-2.5">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={emp.fullName} size="sm" />
                            <div className="min-w-0">
                              <div className="text-sm font-medium truncate">{emp.fullName}</div>
                              <div className="text-[11px] text-muted-foreground truncate">{emp.positionTitle}</div>
                            </div>
                          </div>
                        </td>
                        {filteredSkills.map((s) => {
                          const { lvl, certified, expiringSoon } = getLevel(emp.id, s.id);
                          return (
                            <td key={s.id} className="border-b border-border p-1.5 text-center">
                              <div
                                className={cn(
                                  "h-9 w-full rounded flex items-center justify-center text-xs font-semibold border relative",
                                  levelColor(lvl)
                                )}
                                title={`${s.name}: ${levelLabels[lvl]}${certified ? " · Sertifikalı" : ""}${expiringSoon ? " · Süresi yakın" : ""}`}
                              >
                                {lvl > 0 ? lvl : ""}
                                {certified && <BadgeCheck className="absolute top-0 right-0 h-2.5 w-2.5 text-success" />}
                                {expiringSoon && <span className="absolute bottom-0 right-0 h-1.5 w-1.5 rounded-full bg-warning" />}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-2.5 border-t border-border bg-muted/20 flex items-center gap-3 text-[11px] flex-wrap">
                <span className="text-muted-foreground">Lejant:</span>
                {[1, 2, 3, 4].map((l) => (
                  <span key={l} className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs", levelColor(l as SkillLevel))}>
                    <strong>{l}</strong> {levelLabels[l]}
                  </span>
                ))}
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><BadgeCheck className="h-3 w-3 text-success" /> Sertifikalı</span>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><span className="h-1.5 w-1.5 rounded-full bg-warning" /> Süresi yakın</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="makine">
          <Card>
            <CardHeader>
              <CardTitle>Makine × Uygun Personel</CardTitle>
              <CardDescription>Her makine için yetkinlik skoru en yüksek personeller</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {machines.map((m) => {
                  const eligible = getEligibleEmployeesForMachine(m.id).slice(0, 5);
                  return (
                    <div key={m.id} className="border border-border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2.5">
                          <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center">
                            <Cog className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="font-semibold text-sm">{m.code} – {m.name}</div>
                            <div className="text-xs text-muted-foreground">
                              Gerekli yetkinlikler: {m.requiredSkillIds?.map((sid) => skills.find((s) => s.id === sid)?.name).join(", ")}
                            </div>
                          </div>
                        </div>
                        <Badge variant="info">{eligible.length} uygun</Badge>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2">
                        {eligible.map((e, i) => {
                          const emp = employees.find((x) => x.id === e.employeeId);
                          if (!emp) return null;
                          return (
                            <div key={e.employeeId} className="flex items-center gap-2 p-2 rounded-md border border-border/60 bg-muted/30">
                              <span className="text-xs font-bold text-muted-foreground tabular-nums w-5">{i + 1}.</span>
                              <Avatar name={emp.fullName} size="sm" />
                              <div className="flex-1 min-w-0">
                                <div className="text-xs font-medium truncate">{emp.fullName}</div>
                                <div className="text-[10px] text-muted-foreground">Skor {e.score}</div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bosluklar">
          <Card>
            <CardHeader>
              <CardTitle>Yetkinlik Boşlukları</CardTitle>
              <CardDescription>Her makine için 2'den az uygun personel olan kritik durumlar</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {machines.map((m) => {
                  const eligible = getEligibleEmployeesForMachine(m.id);
                  const isGap = eligible.length < 3;
                  return (
                    <div key={m.id} className={cn("flex items-center gap-3 p-3 rounded-md border", isGap ? "bg-destructive/5 border-destructive/30" : "border-border")}>
                      <div className={cn("h-9 w-9 rounded-md flex items-center justify-center", isGap ? "bg-destructive/10 text-destructive" : "bg-success/10 text-success")}>
                        {isGap ? <AlertTriangle className="h-4 w-4" /> : <BadgeCheck className="h-4 w-4" />}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium">{m.code} – {m.name}</div>
                        <div className="text-xs text-muted-foreground">{eligible.length} uygun personel · Önerilen min: 3</div>
                      </div>
                      <div className="flex gap-2">
                        {isGap && <Button variant="outline" size="sm">Eğitim Planla</Button>}
                        <Badge variant={isGap ? "danger" : "success"}>{eligible.length}</Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
