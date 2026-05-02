import * as React from "react";
import { Layers, Plus, ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { KpiCard } from "@/components/shared/kpi-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { eightDs } from "@/data";
import { formatDateTR } from "@/lib/utils";

export function EightDPage() {
  const [active, setActive] = React.useState(eightDs[0]?.id ?? "");
  const selected = eightDs.find((e) => e.id === active);

  return (
    <div>
      <PageHeader
        title="8D Raporları"
        description="Müşteri/iç şikayet için 8 disiplin metodolojisi."
        breadcrumbs={[{ label: "Kalite", to: "/quality" }, { label: "8D" }]}
        actions={<Button size="sm"><Plus className="h-4 w-4" /> Yeni 8D</Button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <KpiCard label="Toplam" value={eightDs.length} icon={<Layers className="h-4 w-4" />} variant="primary" />
        <KpiCard label="Açık" value={eightDs.filter((e) => e.status !== "kapali").length} variant="warning" />
        <KpiCard label="Doğrulamada" value={eightDs.filter((e) => e.status === "dogrulama").length} variant="info" />
        <KpiCard label="Kapalı" value={eightDs.filter((e) => e.status === "kapali").length} variant="success" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="space-y-2">
          {eightDs.map((e) => (
            <button
              key={e.id}
              onClick={() => setActive(e.id)}
              className={`w-full text-left p-3 rounded-md border transition-colors ${
                active === e.id ? "border-primary bg-primary/5" : "border-border bg-card hover:bg-accent"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono text-xs">{e.code}</span>
                <StatusBadge status={e.status} />
              </div>
              <div className="text-sm font-medium line-clamp-2">{e.problem}</div>
              <div className="text-[11px] text-muted-foreground mt-1">{e.customer ?? "İç"}</div>
            </button>
          ))}
        </div>
        {selected && (
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>{selected.code}</CardTitle>
                  <CardDescription>{selected.problem}</CardDescription>
                </div>
                <StatusBadge status={selected.status} />
              </div>
              <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                <Avatar name={selected.ownerName} size="xs" />
                <span>{selected.ownerName}</span>
                <span>·</span>
                <span>Açıldı {formatDateTR(selected.openedAt)}</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { code: "D1", title: "Ekip Oluşturma", content: selected.d1Team.join(", ") },
                  { code: "D2", title: "Problem Tanımı", content: selected.d2Description },
                  { code: "D3", title: "Geçici Aksiyon", content: selected.d3InterimAction },
                  { code: "D4", title: "Kök Neden", content: selected.d4RootCause },
                  { code: "D5", title: "Kalıcı Aksiyon", content: selected.d5PermanentAction },
                  { code: "D6", title: "Uygulama", content: selected.d6Implementation },
                  { code: "D7", title: "Önleme", content: selected.d7Prevention },
                  { code: "D8", title: "Takdir", content: selected.d8Recognition ?? "—" },
                ].map((d) => (
                  <div key={d.code} className="flex gap-3">
                    <div className="h-8 w-8 rounded-md bg-primary/10 text-primary font-bold text-xs flex items-center justify-center shrink-0">{d.code}</div>
                    <div className="flex-1 pt-1">
                      <div className="font-semibold text-sm">{d.title}</div>
                      <div className="text-sm text-muted-foreground mt-0.5">{d.content}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
