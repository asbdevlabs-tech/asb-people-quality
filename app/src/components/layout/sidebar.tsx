import * as React from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Users, UserPlus, Calendar, Clock, Wallet, Plane, TrendingUp,
  GraduationCap, Grid3x3, ShieldAlert, UserCircle2, Compass, LogOut, BarChart3,
  CheckCircle2, Box, AlertTriangle, ClipboardCheck, FileSearch, Building2,
  Truck, Camera, Settings, Cog, Factory, ChevronDown, ChevronRight, Sparkles, Layers, Lock,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
  badgeColor?: string;
}

interface NavGroup {
  label: string;
  items: NavItem[];
  collapsible?: boolean;
  defaultOpen?: boolean;
}

const groups: NavGroup[] = [
  {
    label: "İnsan Kaynakları",
    items: [
      { to: "/hr", label: "Genel Bakış", icon: LayoutDashboard },
      { to: "/hr/employees", label: "Personel Özlük", icon: Users },
      { to: "/hr/recruitment", label: "İşe Alım & ATS", icon: UserPlus, badge: "12" },
      { to: "/hr/shifts", label: "Vardiya Planlama", icon: Calendar },
      { to: "/hr/pdks", label: "PDKS", icon: Clock },
      { to: "/hr/payroll", label: "Bordro & Tahakkuk", icon: Wallet },
      { to: "/hr/leaves", label: "İzin Yönetimi", icon: Plane, badge: "5", badgeColor: "warning" },
      { to: "/hr/performance", label: "Performans", icon: TrendingUp },
      { to: "/hr/training", label: "Eğitim & Gelişim", icon: GraduationCap },
      { to: "/hr/competency", label: "Yetkinlik Matrisi", icon: Grid3x3 },
      { to: "/hr/ohs", label: "İSG", icon: ShieldAlert },
      { to: "/hr/career", label: "Kariyer & Yedekleme", icon: Compass },
      { to: "/hr/offboarding", label: "Çıkış Yönetimi", icon: LogOut },
      { to: "/hr/analytics", label: "İK Analitik", icon: BarChart3 },
      { to: "/hr/self-service", label: "Self-Servis Portal", icon: UserCircle2 },
    ],
  },
  {
    label: "Kalite Yönetim Sistemi",
    items: [
      { to: "/quality", label: "Genel Bakış", icon: LayoutDashboard },
      { to: "/quality/inspections", label: "Kontroller (IQC/IPQC/OQC)", icon: CheckCircle2 },
      { to: "/quality/control-plans", label: "Kontrol Planları", icon: ClipboardCheck },
      { to: "/quality/ncr", label: "Uygunsuzluk (NCR)", icon: AlertTriangle, badge: "3", badgeColor: "danger" },
      { to: "/quality/quarantine", label: "Karantina", icon: Box },
      { to: "/quality/capa", label: "CAPA", icon: FileSearch },
      { to: "/quality/eight-d", label: "8D Raporları", icon: Layers },
      { to: "/quality/suppliers", label: "Tedarikçi Kalite Skoru", icon: Truck },
      { to: "/quality/ai-vision", label: "AI Görüntü Analizi", icon: Camera, badge: "Beta" },
    ],
  },
  {
    label: "Üretim",
    items: [
      { to: "/production", label: "Üretim Genel", icon: Factory },
      { to: "/production/orders", label: "İş Emirleri", icon: ClipboardCheck },
      { to: "/production/machines", label: "Makineler", icon: Cog },
    ],
  },
  {
    label: "Ayarlar",
    items: [
      { to: "/settings", label: "Sistem Ayarları", icon: Settings },
      { to: "/settings/roles", label: "Roller & Yetkiler", icon: Lock },
      { to: "/settings/organization", label: "Organizasyon", icon: Building2 },
    ],
  },
];

export function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const location = useLocation();
  const [openGroups, setOpenGroups] = React.useState<Record<string, boolean>>(() =>
    Object.fromEntries(groups.map((g) => [g.label, true]))
  );

  // Auto-expand the group containing current route
  React.useEffect(() => {
    const active = groups.find((g) => g.items.some((i) => location.pathname.startsWith(i.to)));
    if (active) setOpenGroups((s) => ({ ...s, [active.label]: true }));
  }, [location.pathname]);

  return (
    <aside
      className={cn(
        "bg-sidebar text-sidebar-foreground flex flex-col h-screen border-r border-sidebar-border transition-[width] duration-200 sticky top-0 z-30",
        collapsed ? "w-[72px]" : "w-[260px]"
      )}
    >
      <div className="flex items-center gap-2 px-4 h-14 border-b border-sidebar-border">
        <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-orange-500/15 ring-1 ring-orange-500/40 shrink-0 font-extrabold text-[11px] text-orange-400 tracking-tight">
          ASB
        </div>
        {!collapsed && (
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <div className="text-sm font-semibold tracking-tight text-orange-400">ASB Yazılım</div>
              <span className="text-[9px] font-bold text-orange-300/80 bg-orange-500/15 ring-1 ring-orange-500/30 px-1 py-px rounded leading-none">v10</span>
            </div>
            <div className="text-[10px] text-sidebar-foreground/60 uppercase tracking-wider">People & Quality</div>
          </div>
        )}
        <button
          type="button"
          onClick={onToggle}
          className="text-sidebar-foreground/60 hover:text-white transition-colors p-1 rounded"
          aria-label="Daralt"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronDown className="h-4 w-4 rotate-90" />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-2 no-scrollbar">
        {groups.map((g) => {
          const isOpen = openGroups[g.label] ?? true;
          return (
            <div key={g.label} className="mb-3">
              {!collapsed && (
                <button
                  type="button"
                  onClick={() => setOpenGroups((s) => ({ ...s, [g.label]: !isOpen }))}
                  className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] uppercase tracking-wider text-sidebar-foreground/50 hover:text-sidebar-foreground/80 transition-colors"
                >
                  <span className="font-semibold">{g.label}</span>
                  <ChevronDown className={cn("h-3 w-3 transition-transform", !isOpen && "-rotate-90")} />
                </button>
              )}
              {(isOpen || collapsed) && (
                <div className="space-y-0.5 mt-1">
                  {g.items.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === "/hr" || item.to === "/quality" || item.to === "/production" || item.to === "/settings"}
                      className={({ isActive }) =>
                        cn(
                          "group relative flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                          isActive
                            ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                            : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
                          collapsed && "justify-center px-2"
                        )
                      }
                      title={collapsed ? item.label : undefined}
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      {!collapsed && (
                        <>
                          <span className="flex-1 truncate">{item.label}</span>
                          {item.badge && (
                            <span
                              className={cn(
                                "ml-auto rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                                item.badgeColor === "warning" && "bg-warning/20 text-warning-foreground",
                                item.badgeColor === "danger" && "bg-destructive text-destructive-foreground",
                                !item.badgeColor && "bg-primary/20 text-primary"
                              )}
                            >
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="p-3 border-t border-sidebar-border">
          <div className="rounded-lg bg-sidebar-accent p-3 flex items-start gap-2.5">
            <div className="h-7 w-7 rounded-md bg-primary/20 text-primary flex items-center justify-center shrink-0">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
            <div className="text-xs">
              <div className="font-medium text-white">AI Asistan aktif</div>
              <div className="text-sidebar-foreground/60 mt-0.5">İK & Kalite verileriniz analiz ediliyor</div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
