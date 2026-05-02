import * as React from "react";
import { ChevronLeft, ChevronRight, Plus, AlertTriangle, Sparkles, Filter, Download, Cog } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogFooter } from "@/components/ui/dialog";
import { Label, Input } from "@/components/ui/input";
import { KpiCard } from "@/components/shared/kpi-card";
import { shiftAssignments, shiftPatterns, employees, machines, departments, getEligibleEmployeesForMachine } from "@/data";
import { cn } from "@/lib/utils";

const dayNames = ["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"];

function startOfWeek(d: Date) {
  const day = (d.getDay() + 6) % 7;
  const x = new Date(d);
  x.setDate(d.getDate() - day);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function ShiftsPage() {
  const [weekStart, setWeekStart] = React.useState(() => startOfWeek(new Date()));
  const [dept, setDept] = React.useState<string>("dep-3"); // CNC default
  const [openSuggest, setOpenSuggest] = React.useState<{ employeeId: string; machineId?: string } | null>(null);
  const [openNew, setOpenNew] = React.useState(false);

  const weekDays = React.useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    return d;
  }), [weekStart]);

  const deptEmployees = React.useMemo(() => employees.filter((e) => e.departmentId === dept && e.status !== "ayrildi"), [dept]);

  function getShift(empId: string, day: Date) {
    const ds = day.toISOString().slice(0, 10);
    return shiftAssignments.find((s) => s.employeeId === empId && s.date === ds);
  }

  // KPI per week
  const weekShifts = shiftAssignments.filter((s) => {
    const sd = new Date(s.date);
    return sd >= weekStart && sd < new Date(weekStart.getTime() + 7 * 86400000);
  });
  const totalCells = deptEmployees.length * 7;
  const filled = weekShifts.filter((s) => deptEmployees.some((e) => e.id === s.employeeId) && s.shiftCode !== "H").length;
  const coverage = totalCells > 0 ? Math.round((filled / (deptEmployees.length * 5)) * 100) : 0;
  const conflicts = weekShifts.filter((s) => s.warnings && s.warnings.length > 0).length;
  const productionMachines = machines.filter((m) => m.departmentId === dept);

  return (
    <div>
      <PageHeader
        title="Vardiya Planlama"
        description="Haftalık vardiya planı, makine atamaları ve üretim ihtiyacına göre öneriler."
        breadcrumbs={[{ label: "İK", to: "/hr" }, { label: "Vardiya Planlama" }]}
        actions={
          <>
            <Button variant="outline" size="sm"><Download className="h-4 w-4" /> Plan Aktar</Button>
            <Button size="sm" onClick={() => setOpenNew(true)}><Plus className="h-4 w-4" /> Yeni Vardiya</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <KpiCard label="Bu Hafta Atama" value={weekShifts.filter((s) => s.shiftCode !== "H").length} icon={<Cog className="h-4 w-4" />} variant="primary" />
        <KpiCard label="Personel Sayısı" value={deptEmployees.length} icon={<Cog className="h-4 w-4" />} variant="info" />
        <KpiCard label="Doluluk (5g)" value={`${coverage}%`} icon={<Cog className="h-4 w-4" />} variant="success" />
        <KpiCard label="Uyarı" value={conflicts} icon={<AlertTriangle className="h-4 w-4" />} variant="warning" hint="Yetkinlik / izin / çakışma" />
      </div>

      <Tabs defaultValue="haftalik">
        <TabsList>
          <TabsTrigger value="haftalik">Haftalık Plan</TabsTrigger>
          <TabsTrigger value="kaliplar">Vardiya Kalıpları</TabsTrigger>
          <TabsTrigger value="oneri">AI Öneriler</TabsTrigger>
        </TabsList>

        <TabsContent value="haftalik">
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <div className="flex items-center gap-1">
              <Button variant="outline" size="icon-sm" onClick={() => setWeekStart(new Date(weekStart.getTime() - 7 * 86400000))}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => setWeekStart(startOfWeek(new Date()))}>Bu Hafta</Button>
              <Button variant="outline" size="icon-sm" onClick={() => setWeekStart(new Date(weekStart.getTime() + 7 * 86400000))}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="text-sm font-semibold ml-2">
              {weekStart.toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}
              {" — "}
              {new Date(weekStart.getTime() + 6 * 86400000).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}
            </div>
            <div className="ml-auto flex gap-2">
              <Select value={dept} onChange={(e) => setDept(e.target.value)}>
                {departments.filter((d) => ["uretim","depo"].includes(d.type)).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </Select>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-[11px] uppercase tracking-wider text-muted-foreground">
                    <th className="text-left px-4 py-2 font-medium sticky left-0 bg-muted/40 z-10 min-w-[220px]">Personel / Makine</th>
                    {weekDays.map((d, i) => (
                      <th key={i} className="px-2 py-2 font-medium text-center min-w-[110px]">
                        <div className="text-[10px]">{dayNames[i]}</div>
                        <div className="text-sm font-semibold text-foreground">{d.getDate()}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {deptEmployees.slice(0, 18).map((emp) => (
                    <tr key={emp.id} className="border-b border-border last:border-0 hover:bg-muted/20">
                      <td className="px-4 py-2 sticky left-0 bg-card hover:bg-muted/20 z-10">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={emp.fullName} size="sm" />
                          <div className="min-w-0">
                            <div className="text-sm font-medium truncate">{emp.fullName}</div>
                            <div className="text-[11px] text-muted-foreground truncate">
                              {emp.positionTitle}
                              {emp.defaultMachine && ` · ${emp.defaultMachine}`}
                            </div>
                          </div>
                        </div>
                      </td>
                      {weekDays.map((d, di) => {
                        const s = getShift(emp.id, d);
                        const pattern = s ? shiftPatterns.find((p) => p.id === s.shiftPatternId) : null;
                        return (
                          <td key={di} className="p-1 text-center">
                            {s && pattern ? (
                              <button
                                type="button"
                                draggable
                                className={cn(
                                  "w-full rounded-md text-left px-2 py-1.5 text-xs cursor-grab active:cursor-grabbing transition-all hover:scale-[1.02]",
                                  pattern.code === "S" && "bg-info/15 text-info border border-info/30",
                                  pattern.code === "A" && "bg-warning/15 text-warning-foreground border border-warning/30",
                                  pattern.code === "G" && "bg-purple-100 text-purple-800 border border-purple-200",
                                  pattern.code === "O" && "bg-success/10 text-success border border-success/20",
                                  pattern.code === "H" && "bg-muted text-muted-foreground border border-border",
                                  s.status === "raporlu" && "opacity-60 line-through",
                                  s.status === "devamsiz" && "bg-destructive/10 border-destructive/30 text-destructive"
                                )}
                                title={`${pattern.name}${s.machineId ? ` · ${machines.find((m) => m.id === s.machineId)?.code}` : ""}${s.warnings?.length ? ` · ${s.warnings.join(", ")}` : ""}`}
                              >
                                <div className="font-semibold">{pattern.code}</div>
                                {s.machineId && <div className="text-[10px] opacity-80">{machines.find((m) => m.id === s.machineId)?.code}</div>}
                                {s.warnings && s.warnings.length > 0 && <AlertTriangle className="h-3 w-3 inline ml-1" />}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setOpenSuggest({ employeeId: emp.id })}
                                className="w-full h-9 rounded-md border border-dashed border-border text-muted-foreground hover:border-primary hover:text-primary transition-colors text-xs"
                              >
                                +
                              </button>
                            )}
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
              {shiftPatterns.map((p) => (
                <span key={p.id} className={cn(
                  "inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs",
                  p.code === "S" && "bg-info/15 text-info",
                  p.code === "A" && "bg-warning/15 text-warning-foreground",
                  p.code === "G" && "bg-purple-100 text-purple-800",
                  p.code === "O" && "bg-success/10 text-success",
                  p.code === "H" && "bg-muted text-muted-foreground",
                )}>
                  <strong>{p.code}</strong> {p.name}
                </span>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="kaliplar">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {shiftPatterns.map((p) => (
              <Card key={p.id}>
                <CardContent className="pt-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="inline-flex items-center justify-center h-9 w-9 rounded-md font-bold text-sm" style={{ background: p.color, color: "white" }}>
                        {p.code}
                      </div>
                      <div className="mt-2 font-semibold">{p.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {p.startTime} → {p.endTime} · {p.breakMinutes} dk mola
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">Haftalık {p.weeklyHours ?? 0} saat{p.isNight && " · gece vardiyası"}</div>
                    </div>
                    <Badge variant="muted" size="sm">{p.code}</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="oneri">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary inline-flex items-center justify-center"><Sparkles className="h-4 w-4" /></div>
                <div>
                  <CardTitle>Üretim İhtiyacına Göre Personel Önerisi</CardTitle>
                  <CardDescription>Yetkinlik skoru, sertifika geçerliliği ve mevcut vardiya yüküne göre sıralanır</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {productionMachines.slice(0, 4).map((m) => {
                  const eligible = getEligibleEmployeesForMachine(m.id).slice(0, 3);
                  return (
                    <div key={m.id} className="rounded-lg border border-border p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <div className="font-semibold text-sm">{m.code} — {m.name}</div>
                          <div className="text-xs text-muted-foreground">İhtiyaç: 1 sabah + 1 akşam · Yetkinlik: {m.requiredSkillIds?.length ?? 0} gereksinim</div>
                        </div>
                        <Badge variant={m.status === "aktif" ? "success" : "warning"}>{m.status}</Badge>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        {eligible.map((e) => {
                          const emp = employees.find((x) => x.id === e.employeeId);
                          if (!emp) return null;
                          return (
                            <div key={e.employeeId} className="flex items-center gap-3 p-2.5 rounded-md border border-border/60 bg-muted/20">
                              <Avatar name={emp.fullName} size="sm" />
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium truncate">{emp.fullName}</div>
                                <div className="text-[11px] text-muted-foreground">{e.details}</div>
                              </div>
                              <div className="text-right">
                                <div className="text-sm font-bold tabular-nums">{e.score}</div>
                                <div className="text-[10px] text-muted-foreground">skor</div>
                              </div>
                            </div>
                          );
                        })}
                        {eligible.length === 0 && <div className="col-span-3 text-sm text-muted-foreground italic py-4 text-center">Uygun personel bulunamadı.</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={!!openSuggest} onClose={() => setOpenSuggest(null)} title="Vardiya Ataması" description="Personel için bu güne vardiya seçin">
        <div className="space-y-3">
          <div><Label>Vardiya Kalıbı</Label><Select>{shiftPatterns.map((p) => <option key={p.id}>{p.name}</option>)}</Select></div>
          <div><Label>Makine / Operasyon</Label><Select><option>—</option>{machines.map((m) => <option key={m.id}>{m.code} – {m.name}</option>)}</Select></div>
          <div className="rounded-md bg-info/5 border border-info/20 p-3 text-xs">
            Bu personel atandığında üretim hattı doluluğu, izin durumu ve yetkinlik skoru otomatik kontrol edilir.
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpenSuggest(null)}>Vazgeç</Button>
          <Button onClick={() => setOpenSuggest(null)}>Atamayı Yap</Button>
        </DialogFooter>
      </Dialog>

      <Dialog open={openNew} onClose={() => setOpenNew(false)} title="Yeni Vardiya Ataması">
        <div className="space-y-3">
          <div><Label>Personel</Label><Select>{employees.slice(0, 30).map((e) => <option key={e.id}>{e.fullName}</option>)}</Select></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Tarih</Label><Input type="date" /></div>
            <div><Label>Vardiya</Label><Select>{shiftPatterns.map((p) => <option key={p.id}>{p.name}</option>)}</Select></div>
          </div>
        </div>
        <DialogFooter><Button variant="outline" onClick={() => setOpenNew(false)}>Vazgeç</Button><Button onClick={() => setOpenNew(false)}>Ata</Button></DialogFooter>
      </Dialog>
    </div>
  );
}
