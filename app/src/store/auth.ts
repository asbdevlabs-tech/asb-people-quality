import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User, UserRole } from "@/types";

interface AuthState {
  user: User | null;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  hasRole: (...roles: UserRole[]) => boolean;
}

const accounts: { email: string; password: string; user: User }[] = [
  {
    email: "admin@asbyazilim.com",
    password: "admin123",
    user: { id: "u-admin", email: "admin@asbyazilim.com", fullName: "Hüseyin Yıldırım", role: "admin" },
  },
  {
    email: "ik@asbyazilim.com",
    password: "ik123",
    user: { id: "u-ik", email: "ik@asbyazilim.com", fullName: "Selin Kaya", role: "ik_uzmani" },
  },
  {
    email: "yonetici@asbyazilim.com",
    password: "yonetici123",
    user: { id: "u-mng", email: "yonetici@asbyazilim.com", fullName: "Mehmet Demir", role: "yonetici" },
  },
  {
    email: "vardiya@asbyazilim.com",
    password: "vardiya123",
    user: { id: "u-vrd", email: "vardiya@asbyazilim.com", fullName: "Mustafa Çelik", role: "vardiya_amiri" },
  },
  {
    email: "personel@asbyazilim.com",
    password: "personel123",
    user: { id: "u-emp", email: "personel@asbyazilim.com", fullName: "Ayşe Yılmaz", role: "personel" },
  },
];

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: accounts[0]!.user,
      login: (email, password) => {
        const acc = accounts.find((a) => a.email === email && a.password === password);
        if (acc) {
          set({ user: acc.user });
          return true;
        }
        return false;
      },
      logout: () => set({ user: null }),
      hasRole: (...roles) => {
        const u = get().user;
        return !!u && roles.includes(u.role);
      },
    }),
    { name: "asb-people-quality-auth" }
  )
);

export function getAccountList() {
  return accounts.map((a) => ({ email: a.email, password: a.password, role: a.user.role, name: a.user.fullName }));
}
