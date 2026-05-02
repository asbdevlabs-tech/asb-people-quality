import * as React from "react";
import { Plus, Check, X as XIcon, Calendar as CalIcon, AlertTriangle, ChevronLeft, ChevronRight, Factory, Filter, Download } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { FilterBar } from "@/components/shared/filter-bar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogFooter } from "@/components/ui/dialog";
import { Input, Label, Textarea } from "@/components/ui/input";
import { DataTable, type Column } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { KpiCard } from "@/components/shared/kpi-card";
import { leaveRequests, leaveBalances, employees, departments } from "@/data";
import { formatDateTR, daysBetween } from "@/lib/utils";
import type { LeaveRequest } from "@/types";

const typeLabels: Record<string, string> = {
  yillik: "Yıllık", mazeret: "Mazeret", ucretsiz: "Ücretsiz", raporlu: "Raporlu",
  evlilik: "Evlilik", dogum: "Doğum", babalik: "Babalık", olum: "Vefat", is_kazasi: "İş Kazası", egitim: "Eğitim",
};

const typeColors: Record<string, string> = {
  yillik: "bg-info/15 text-info border-info/30",
  raporlu: "bg-warning/15 text-warning-foreground border-warning/30",
  mazeret: "bg-primary/10 text-primary border-primary/20",
  ucretsiz: "bg-muted text-muted-foreground border-border",
};

function MiniCalendar() {
  const [date, setDate] = React.useState(new Date());
  const year = date.getFullYear();
  const month = date.getMonth();
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const startDay = (first.getDay() + 6) % 7;
  const days: { date: Date; isCurrent: boolean }[] = [];

  for (let i = startDay; i > 0; i--) {
    days.push({ date: new Date(year, month, 1 - i), isCurrent: false });
  }
  for (let d = 1; d <= last.getDate(); d++) {
    days.push({ date: new Date(year, month, d), isCurrent: true });
  }
  while (days.length % 7 !== 0) {
    const prev = days[days.length - 1]!.date;
    days.push({ date: new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + 1), isCurrent: false });
  }

  const monthNames = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
  const dayNames = ["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"];
  const today = new Date();

  // For each day, find leaves that cover it
  function getLeavesForDay(d: Date) {
    const ds = d.toISOString().slice(0, 10);
    return leaveRequests.filter((l) => (l.status === "onaylandi" || l.status === "ik_bekliyor") && ds >= l.startDate && ds <= l.endDate);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-semibold text-sm">{monthNames[month]} {year}</h4>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon-sm" onClick={() => setDate(new Date(year, month - 1, 1))}><ChevronLeft className="h-4 w-4" /></Button>
          <Button variant="outline" size="sm" onClick={() => setDate(new Date())}>Bugün</Button>
          <Button variant="outline" size="icon-sm" onClick={() => setDate(new Date(year, month + 1, 1))}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
        {dayNames.map((d) => <div key={d} className="text-center font-medium py-1">{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, i) => {
          const isToday = day.date.toDateString() === today.toDateString();
          const leaves = getLeavesForDay(day.date);
          return (
            <div
              key={i}
              className={`aspect-square rounded-md border text-xs p-1 flex flex-col ${
                day.isCurrent ? "border-border bg-card hover:bg-accent" : "border-transparent bg-muted/30 text-muted-foreground/50"
              } ${isToday ? "ring-2 ring-primary border-primary" : ""}`}
            >
              <div className={`font-medium ${isToday ? "text-primary" : ""}`}>{day.date.getDate()}</div>
              <div className="mt-auto flex gap-0.5 flex-wrap">
                {leaves.slice(0, 3).map((l, j) => (
                  <div
                    key={j}
                    className={`h-1.5 w-1.5 rounded-full ${l.type === "yillik" ? "bg-info" : l.type === "raporlu" ? "bg-warning" : "bg-primary"}`}
                    title={`${l.employeeName} - ${typeLabels[l.type]}`}
                  />
                ))}
                {leaves.length > 3 && <span className="text-[8px] text-muted-foreground">+{leaves.length - 3}</span>}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-3 mt-3 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-info" /> Yıllık</span>
        <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-warning" /> Raporlu</span>
        <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-primary" /> Mazeret/Diğer</span>
      </div>
    </div>
  );
}

export function LeavesPage() {
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState("all");
  const [type, setType] = React.useState("all");
  const [dept, setDept] = React.useState("all");
  const [openNew, setOpenNew] = React.useState(false);
  const [openImpact, setOpenImpact] = React.useState<LeaveRequest | null>(null);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLocaleLowerCase("tr");
    return leaveRequests.filter((l) => {
      if (q && !`${l.employeeName} ${l.code} ${l.reason ?? ""}`.toLocaleLowerCase("tr").includes(q)) return false;
      if (status !== "all" && l.status !== status) return false;
      if (type !== "all" && l.type !== type) return false;
      if (dept !== "all" && l.departmentName !== departments.find((d) => d.id === dept)?.name) return false;
      return true;
    });
  }, [search, status, type, dept]);

  const open = leaveRequests.filter((l) => l.status === "yonetici_bekliyor" || l.status === "ik_bekliyor");
  const onLeaveToday = leaveRequests.filter((l) => {
    const today = new Date().toISOString().slice(0, 10);
    return l.status === "onaylandi" && today >= l.startDate && today <= l.endDate;
  });

  const columns: Column<LeaveRequest>[] = [
    {
      key: "code", header: "Kod", sortable: true, sortKey: (r) => r.code,
      cell: (r) => <span className="font-mono text-xs text-muted-foreground">{r.code}</span>,
    },
    {
      key: "employee", header: "Personel", sortable: true, sortKey: (r) => r.employeeName,
      cell: (r) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={r.employeeName} size="sm" />
          <div>
            <div className="text-sm font-medium">{r.employeeName}</div>
            <div className="text-[11px] text-muted-foreground">{r.departmentName}</div>
          </div>
        </div>
      ),
    },
    {
      key: "type", header: "Tür",
      cell: (r) => <Badge variant="outline" size="sm" className={typeColors[r.type] ?? ""}>{typeLabels[r.type] ?? r.type}</Badge>,
    },
    {
      key: "dates", header: "Tarihler", sortable: true, sortKey: (r) => new Date(r.startDate).getTime(),
      cell: (r) => (
        <div className="text-sm">
          <div>{formatDateTR(r.startDate)} → {formatDateTR(r.endDate)}</div>
          <div className="text-[11px] text-muted-foreground">{r.totalDays} gün</div>
        </div>
      ),
    },
    {
      key: "impact", header: "Üretim Etkisi",
      cell: (r) => r.productionImpact ? (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); setOpenImpact(r); }}
          className="inline-flex items-center gap-1 text-xs hover:underline"
        >
          <Factory className="h-3 w-3" />
          <Badge variant={r.productionImpact.riskLevel === "kritik" ? "danger" : r.productionImpact.riskLevel === "yuksek" ? "warning" : r.productionImpact.riskLevel === "orta" ? "info" : "muted"} size="sm">
            {r.productionImpact.riskLevel}
          </Badge>
        </button>
      ) : <span className="text-xs text-muted-foreground">—</span>,
    },
    { key: "status", header: "Durum", cell: (r) => <StatusBadge status={r.status} /> },
    {
      key: "actions", header: "", align: "right",
      cell: (r) => r.status === "yonetici_bekliyor" || r.status === "ik_bekliyor" ? (
        <div className="flex items-center gap-1 justify-end">
          <Button variant="ghost" size="icon-sm" className="text-success hover:bg-success/10"><Check className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon-sm" className="text-destructive hover:bg-destructive/10"><XIcon className="h-4 w-4" /></Button>
        </div>
      ) : null,
    },
  ];

  return (
    <div>
      <PageHeader
        title="İzin Yönetimi"
        description="Tüm izin taleplerini takip edin, onaylayın ve üretim etkisini değerlendirin."
        breadcrumbs={[{ label: "İK", to: "/hr" }, { label: "İzin Yönetimi" }]}
        actions={
          <>
            <Button variant="outline" size="sm"><Download className="h-4 w-4" /> Aktar</Button>
            <Button size="sm" onClick={() => setOpenNew(true)}><Plus className="h-4 w-4" /> Yeni İzin Talebi</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <KpiCard label="Açık Talepler" value={open.length} icon={<CalIcon className="h-4 w-4" />} variant="warning" />
        <KpiCard label="Bugün İzinli" value={onLeaveToday.length} icon={<CalIcon className="h-4 w-4" />} variant="info" />
        <KpiCard label="Bu Ay Onaylanan" value={leaveRequests.filter((l) => l.status === "onaylandi").length} icon={<Check className="h-4 w-4" />} variant="success" />
        <KpiCard label="Üretim Riskli" value={leaveRequests.filter((l) => l.productionImpact && (l.productionImpact.riskLevel === "yuksek" || l.productionImpact.riskLevel === "kritik")).length} icon={<AlertTriangle className="h-4 w-4" />} variant="danger" />
      </div>

      <Tabs defaultValue="liste">
        <TabsList>
          <TabsTrigger value="liste">Tüm Talepler</TabsTrigger>
          <TabsTrigger value="onayim">Onayım Bekliyor</TabsTrigger>
          <TabsTrigger value="takvim">Takvim Görünümü</TabsTrigger>
          <TabsTrigger value="bakiye">İzin Bakiyeleri</TabsTrigger>
        </TabsList>

        <TabsContent value="liste">
          <FilterBar search={{ value: search, onChange: setSearch, placeholder: "Personel, kod veya açıklama..." }} />
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-4">
            <Select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">Tüm Durumlar</option>
              <option value="yonetici_bekliyor">Yönetici Onayı</option>
              <option value="ik_bekliyor">İK Onayı</option>
              <option value="onaylandi">Onaylandı</option>
              <option value="reddedildi">Reddedildi</option>
            </Select>
            <Select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="all">Tüm Türler</option>
              {Object.entries(typeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
            <Select value={dept} onChange={(e) => setDept(e.target.value)}>
              <option value="all">Tüm Departmanlar</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </Select>
          </div>
          <DataTable data={filtered} columns={columns} rowKey={(r) => r.id} pagination={{ pageSize: 12 }} initialSort={{ key: "dates", dir: "desc" }} />
        </TabsContent>

        <TabsContent value="onayim">
          <DataTable data={open} columns={columns} rowKey={(r) => r.id} pagination={{ pageSize: 10 }} />
        </TabsContent>

        <TabsContent value="takvim">
          <Card>
            <CardHeader>
              <CardTitle>İzin Takvimi</CardTitle>
              <CardDescription>Onaylı izinler renkli noktalar olarak gösterilir</CardDescription>
            </CardHeader>
            <CardContent><MiniCalendar /></CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bakiye">
          <Card>
            <CardHeader>
              <CardTitle>Personel İzin Bakiyeleri</CardTitle>
              <CardDescription>Yıllık hak / kalan / kullanılan</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-[11px] uppercase tracking-wider text-muted-foreground">
                      <th className="text-left py-2 px-3">Personel</th>
                      <th className="text-left py-2 px-3">Departman</th>
                      <th className="text-right py-2 px-3">Yıllık Hak</th>
                      <th className="text-right py-2 px-3">Kullanılan</th>
                      <th className="text-right py-2 px-3">Kalan</th>
                      <th className="text-right py-2 px-3">Mazeret</th>
                      <th className="text-right py-2 px-3">Raporlu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaveBalances.slice(0, 25).map((b) => {
                      const emp = employees.find((e) => e.id === b.employeeId);
                      if (!emp) return null;
                      return (
                        <tr key={b.employeeId} className="border-b border-border last:border-0 hover:bg-muted/40">
                          <td className="py-2 px-3">
                            <div className="flex items-center gap-2"><Avatar name={emp.fullName} size="sm" /><span className="font-medium">{emp.fullName}</span></div>
                          </td>
                          <td className="py-2 px-3 text-muted-foreground">{emp.departmentName}</td>
                          <td className="py-2 px-3 text-right tabular-nums">{b.yillikHak}</td>
                          <td className="py-2 px-3 text-right tabular-nums text-warning-foreground">{b.yillikKullanilan}</td>
                          <td className="py-2 px-3 text-right tabular-nums font-semibold text-success">{b.yillikKalan}</td>
                          <td className="py-2 px-3 text-right tabular-nums">{b.mazeretKullanilan}</td>
                          <td className="py-2 px-3 text-right tabular-nums">{b.raporluGun}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* New leave dialog */}
      <Dialog open={openNew} onClose={() => setOpenNew(false)} title="Yeni İzin Talebi" description="Yeni izin talebi oluşturun. Üretim etkisi otomatik analiz edilir.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="md:col-span-2"><Label>Personel</Label><Select><option>Seçiniz...</option>{employees.slice(0, 30).map((e) => <option key={e.id}>{e.fullName}</option>)}</Select></div>
          <div><Label>İzin Türü</Label><Select>{Object.entries(typeLabels).map(([k, v]) => <option key={k}>{v}</option>)}</Select></div>
          <div><Label>Toplam Gün</Label><Input type="number" defaultValue={1} min={0.5} step={0.5} /></div>
          <div><Label>Başlangıç</Label><Input type="date" /></div>
          <div><Label>Bitiş</Label><Input type="date" /></div>
          <div className="md:col-span-2"><Label>Sebep / Not</Label><Textarea placeholder="Açıklayıcı bilgi giriniz..." /></div>
        </div>
        <div className="mt-3 p-3 bg-info/5 border border-info/20 rounded-md flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-info shrink-0 mt-0.5" />
          <div className="text-xs text-muted-foreground">
            <strong className="text-foreground">Üretim Etki Analizi:</strong> Talep gönderildiğinde, etkilenen makine/sipariş ve önerilen yedek personel otomatik hesaplanacaktır.
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpenNew(false)}>Vazgeç</Button>
          <Button onClick={() => setOpenNew(false)}>Talep Oluştur</Button>
        </DialogFooter>
      </Dialog>

      {/* Production impact dialog */}
      <Dialog open={!!openImpact} onClose={() => setOpenImpact(null)} title="Üretim Etki Analizi" description={openImpact ? `${openImpact.employeeName} · ${formatDateTR(openImpact.startDate)} → ${formatDateTR(openImpact.endDate)}` : ""}>
        {openImpact && openImpact.productionImpact && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-md border border-border p-3">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Risk Seviyesi</div>
                <div className="mt-1"><StatusBadge status={openImpact.productionImpact.riskLevel} /></div>
              </div>
              <div className="rounded-md border border-border p-3">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Etkilenen Sipariş</div>
                <div className="mt-1 font-mono text-sm">{openImpact.productionImpact.affectedOrders.length || "—"}</div>
              </div>
            </div>
            <div>
              <Label>Etkilenen Makineler</Label>
              <div className="flex gap-2 flex-wrap">
                {openImpact.productionImpact.affectedMachines.length === 0 && <span className="text-sm text-muted-foreground">Yok</span>}
                {openImpact.productionImpact.affectedMachines.map((m) => <Badge key={m} variant="warning" size="sm">{m}</Badge>)}
              </div>
            </div>
            <div>
              <Label>Önerilen Yedek Personel (Yetkinlik bazlı)</Label>
              <div className="rounded-md border border-border p-3 text-sm bg-info/5">
                <div className="font-medium">Mehmet Yıldız</div>
                <div className="text-xs text-muted-foreground">Yetkinlik skoru 92/100 · Aynı vardiyada</div>
              </div>
            </div>
            {openImpact.productionImpact.note && (
              <div className="text-xs p-3 rounded-md bg-warning/10 border border-warning/30">{openImpact.productionImpact.note}</div>
            )}
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpenImpact(null)}>Kapat</Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
