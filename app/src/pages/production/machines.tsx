import * as React from "react";
import { Cog } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { machines, skills } from "@/data";

export function MachinesPage() {
  return (
    <div>
      <PageHeader title="Makineler" description="Tüm üretim makineleri ve gerekli yetkinlik tanımları." breadcrumbs={[{ label: "Üretim", to: "/production" }, { label: "Makineler" }]} />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {machines.map((m) => (
          <Card key={m.id}>
            <CardContent className="pt-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-10 w-10 rounded-md bg-primary/10 text-primary flex items-center justify-center"><Cog className="h-5 w-5" /></div>
                  <div>
                    <div className="font-semibold">{m.code}</div>
                    <div className="text-xs text-muted-foreground">{m.name}</div>
                  </div>
                </div>
                <Badge variant={m.status === "aktif" ? "success" : m.status === "bakim" ? "warning" : "danger"}>{m.status}</Badge>
              </div>
              {m.requiredSkillIds && m.requiredSkillIds.length > 0 && (
                <div className="mt-3">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1.5">Gerekli Yetkinlik</div>
                  <div className="flex flex-wrap gap-1">
                    {m.requiredSkillIds.map((sid) => {
                      const s = skills.find((sk) => sk.id === sid);
                      return s ? <Badge key={sid} variant="outline" size="sm">{s.name}</Badge> : null;
                    })}
                  </div>
                </div>
              )}
              {m.hourlyCapacity && <div className="text-xs text-muted-foreground mt-2">Saatlik kapasite: <strong className="text-foreground">{m.hourlyCapacity} adet/saat</strong></div>}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
