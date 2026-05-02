import * as React from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuthStore, getAccountList } from "@/store/auth";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { ArrowRight, Loader2, Eye, EyeOff, ShieldCheck } from "lucide-react";

export function LoginPage() {
  const { user, login } = useAuthStore();
  const navigate = useNavigate();
  const [email, setEmail] = React.useState("admin@asbyazilim.com");
  const [password, setPassword] = React.useState("admin123");
  const [showPwd, setShowPwd] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  if (user) return <Navigate to="/hr" replace />;

  const accounts = getAccountList();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setTimeout(() => {
      const ok = login(email, password);
      setLoading(false);
      if (ok) navigate("/hr");
      else setError("E-posta veya şifre hatalı.");
    }, 500);
  }

  return (
    <div className="min-h-screen w-full flex">
      {/* Left brand panel */}
      <div className="hidden lg:flex flex-col w-[42%] bg-gradient-to-br from-[#0a1330] via-[#0e1a4a] to-[#1a2a5e] text-white p-10 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.07]" style={{
          backgroundImage: "radial-gradient(circle at 20% 20%, white 0.5px, transparent 1px), radial-gradient(circle at 80% 60%, white 0.5px, transparent 1px)",
          backgroundSize: "32px 32px",
        }} />
        <div className="relative">
          <div className="flex items-center gap-2.5 mb-12">
            <div className="h-10 w-10 rounded-xl bg-orange-500/15 ring-1 ring-orange-500/40 flex items-center justify-center font-extrabold text-sm text-orange-300 tracking-tight">ASB</div>
            <div>
              <div className="flex items-center gap-1.5">
                <div className="font-semibold text-lg text-orange-300">ASB Yazılım</div>
                <span className="text-[10px] font-bold text-orange-200 bg-orange-500/20 ring-1 ring-orange-500/40 px-1.5 py-0.5 rounded leading-none">v10</span>
              </div>
              <div className="text-[11px] text-white/60 uppercase tracking-wider">People & Quality Platform</div>
            </div>
          </div>
        </div>
        <div className="relative flex-1 flex flex-col justify-center">
          <div className="text-[11px] uppercase tracking-[0.2em] text-white/50 mb-4">Mobilya Üretim & Perakende</div>
          <h1 className="text-4xl xl:text-5xl font-semibold leading-tight tracking-tight mb-5">
            İnsan kaynakları, kalite ve üretim <span className="text-white/60">tek platformda.</span>
          </h1>
          <p className="text-white/70 text-base max-w-md leading-relaxed">
            Vardiyadan bordroya, IQC'den 8D'ye — saha verisi, yetkinlik matrisi ve KPI'lar entegre çalışır.
          </p>
          <div className="mt-12 grid grid-cols-3 gap-3 max-w-md">
            {[
              { v: "%99.95", l: "Sistem uptime" },
              { v: "<200ms", l: "Saha veri gecikmesi" },
              { v: "ISO 27001", l: "Güvenlik standardı" },
            ].map((s) => (
              <div key={s.l} className="rounded-lg border border-white/10 bg-white/[0.04] p-3">
                <div className="text-base font-semibold">{s.v}</div>
                <div className="text-[11px] text-white/50 mt-1">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative text-xs text-white/40 inline-flex items-center gap-2">
          <ShieldCheck className="h-3.5 w-3.5" />
          KVKK uyumlu · Tüm veriler şifrelenir · 2026 ASB Yazılım
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-10">
            <div className="h-9 w-9 rounded-lg bg-orange-500/15 ring-1 ring-orange-500/40 flex items-center justify-center font-extrabold text-xs text-orange-500 tracking-tight">ASB</div>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-orange-500">ASB Yazılım</span>
              <span className="text-[10px] font-bold text-orange-600 bg-orange-100 ring-1 ring-orange-300 px-1.5 py-0.5 rounded leading-none">v10</span>
            </div>
          </div>
          <h2 className="text-2xl font-semibold tracking-tight mb-1">Giriş yap</h2>
          <p className="text-sm text-muted-foreground mb-7">Kurumsal hesabınızla devam edin.</p>

          <form onSubmit={submit} className="space-y-3.5">
            <div>
              <Label>E-posta</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ad.soyad@asbyazilim.com" autoFocus required />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <Label>Şifre</Label>
                <button type="button" className="text-[11px] text-primary hover:underline mb-1.5">Şifremi unuttum</button>
              </div>
              <div className="relative">
                <Input
                  type={showPwd ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPwd((v) => !v)}
                  aria-label="Şifreyi göster"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            {error && <div className="text-xs text-destructive">{error}</div>}

            <Button type="submit" className="w-full mt-1" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Giriş yap <ArrowRight className="h-4 w-4" /></>}
            </Button>
          </form>

          <div className="mt-7">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Demo Hesapları</div>
            <div className="grid grid-cols-1 gap-1.5">
              {accounts.map((a) => (
                <button
                  key={a.email}
                  type="button"
                  onClick={() => { setEmail(a.email); setPassword(a.password); }}
                  className="flex items-center justify-between rounded-md border border-border bg-card hover:bg-accent transition-colors px-3 py-2 text-left text-xs"
                >
                  <div>
                    <div className="font-medium">{a.name}</div>
                    <div className="text-muted-foreground">{a.email}</div>
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {a.role.replace(/_/g, " ")}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
