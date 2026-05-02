import * as React from "react";
import { Bell, Search, ChevronDown, LogOut, User as UserIcon, Settings, HelpCircle } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Dropdown, DropdownItem, DropdownLabel, DropdownSeparator } from "@/components/ui/dropdown";
import { useAuthStore } from "@/store/auth";
import { notifications } from "@/data";
import { cn } from "@/lib/utils";

const roleLabels: Record<string, string> = {
  admin: "Sistem Yöneticisi",
  ik_uzmani: "İK Uzmanı",
  yonetici: "Yönetici",
  vardiya_amiri: "Vardiya Amiri",
  personel: "Personel",
};

export function Topbar() {
  const { user, logout } = useAuthStore();
  const [notifOpen, setNotifOpen] = React.useState(false);
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-20 h-14 bg-card/95 backdrop-blur border-b border-border flex items-center px-4 md:px-6 gap-3">
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <input
          type="search"
          placeholder="Personel, izin, NCR, eğitim ara..."
          className="h-9 w-full rounded-md border border-input bg-muted/40 pl-9 pr-12 py-1.5 text-sm focus:bg-card transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-ring"
        />
        <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 hidden md:inline-flex h-5 items-center gap-0.5 rounded border border-border bg-card px-1.5 font-mono text-[10px] text-muted-foreground">
          ⌘K
        </kbd>
      </div>

      <div className="ml-auto flex items-center gap-1">
        <Dropdown
          trigger={
            <button
              type="button"
              className="relative h-9 w-9 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground inline-flex items-center justify-center"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label="Bildirimler"
            >
              <Bell className="h-4 w-4" />
              {unread > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive border-2 border-card" />
              )}
            </button>
          }
          align="right"
          className="!min-w-[360px]"
        >
          <div className="flex items-center justify-between px-2.5 pt-1 pb-2">
            <div className="text-sm font-semibold">Bildirimler</div>
            <button className="text-xs text-primary hover:underline">Tümünü gör</button>
          </div>
          <div className="max-h-[400px] overflow-y-auto">
            {notifications.slice(0, 6).map((n) => (
              <div
                key={n.id}
                className={cn(
                  "px-2.5 py-2 hover:bg-accent rounded-md cursor-pointer text-sm",
                  !n.read && "bg-accent/40"
                )}
              >
                <div className="flex items-start gap-2">
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full mt-1.5 shrink-0",
                      n.type === "danger" && "bg-destructive",
                      n.type === "warning" && "bg-warning",
                      n.type === "success" && "bg-success",
                      n.type === "info" && "bg-info"
                    )}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-foreground line-clamp-1">{n.title}</div>
                    <div className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{n.message}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Dropdown>

        <button
          type="button"
          className="h-9 w-9 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground inline-flex items-center justify-center"
          aria-label="Yardım"
        >
          <HelpCircle className="h-4 w-4" />
        </button>

        <div className="h-6 w-px bg-border mx-1" />

        <Dropdown
          trigger={
            <button type="button" className="flex items-center gap-2 hover:bg-accent rounded-md pl-1.5 pr-2 h-9">
              <Avatar name={user?.fullName ?? "Misafir"} size="sm" />
              <div className="hidden md:flex flex-col items-start min-w-0 max-w-[160px]">
                <span className="text-xs font-medium text-foreground truncate">{user?.fullName ?? "—"}</span>
                <span className="text-[10px] text-muted-foreground">{roleLabels[user?.role ?? "personel"]}</span>
              </div>
              <ChevronDown className="h-3 w-3 text-muted-foreground" />
            </button>
          }
        >
          <DropdownLabel>{user?.email}</DropdownLabel>
          <DropdownSeparator />
          <DropdownItem><UserIcon className="h-4 w-4 text-muted-foreground" /> Profilim</DropdownItem>
          <DropdownItem><Settings className="h-4 w-4 text-muted-foreground" /> Tercihler</DropdownItem>
          <DropdownSeparator />
          <DropdownItem destructive onClick={logout}><LogOut className="h-4 w-4" /> Oturumu Kapat</DropdownItem>
        </Dropdown>
      </div>
    </header>
  );
}
