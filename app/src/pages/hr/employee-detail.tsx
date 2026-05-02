import * as React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Mail, Phone, MapPin, Briefcase, Calendar, CreditCard, GraduationCap,
  ShieldAlert, Users, FileText, Award, AlertTriangle, ChevronLeft,
  Edit, Download, MoreHorizontal, Building, Cake, Cog, Heart, Plus, BadgeCheck,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { StatusBadge } from "@/components/shared/status-badge";
import { Dropdown, DropdownItem, DropdownSeparator } from "@/components/ui/dropdown";
import { employees, getEmployeeSkills, leaveRequests, leaveBalances, performanceReviews, trainingRecords, payrollItems } from "@/data";
import { formatDateTR, formatTRY, formatNumber, tenureFromDate } from "@/lib/utils";

function InfoRow({ icon, label, value, copyable }: { icon: React.ReactNode; label: string; value: React.ReactNode; copyable?: boolean }) {
  return (
    <div className="flex items-start gap-3 py-2 border-b border-border/60 last:border-0">
      <div className="h-8 w-8 rounded-md bg-muted/60 flex items-center justify-center text-muted-foreground shrink-0 mt-0.5">{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">{label}</div>
        <div className="text-sm font-medium mt-0.5 break-words">{value}</div>
      </div>
    </div>
  );
}

function SectionCard({ title, description, children, action }: { title: string; description?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{title}</CardTitle>
            {description && <CardDescription>{description}</CardDescription>}
          </div>
          {action}
        </div>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

const skillLevelLabels = ["Yok","Öğreniyor","Yardımla","Bağımsız","Eğitebilir"];
const skillLevelColors = ["bg-muted","bg-info/30","bg-info","bg-success","bg-success"];

export function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const employee = employees.find((e) => e.id === id);
  if (!employee) {
    return (
      <div className="py-16 text-center">
        <h2 className="text-lg font-semibold mb-2">Personel bulunamadı</h2>
        <Button onClick={() => navigate("/hr/employees")}><ChevronLeft className="h-4 w-4" /> Listeye dön</Button>
      </div>
    );
  }

  const skills = getEmployeeSkills(employee.id);
  const myLeaves = leaveRequests.filter((l) => l.employeeId === employee.id);
  const myBalance = leaveBalances.find((b) => b.employeeId === employee.id);
  const myReviews = performanceReviews.filter((r) => r.employeeId === employee.id);
  const myTrainings = trainingRecords.filter((t) => t.employeeId === employee.id);
  const myPayrolls = payrollItems.filter((p) => p.employeeId === employee.id);

  return (
    <div>
      <PageHeader
        title={employee.fullName}
        description={`${employee.positionTitle} · ${employee.departmentName}`}
        breadcrumbs={[
          { label: "İK", to: "/hr" },
          { label: "Personel", to: "/hr/employees" },
          { label: employee.fullName },
        ]}
        actions={
          <>
            <Button variant="outline" size="sm"><Download className="h-4 w-4" /> Özlük Dosyası</Button>
            <Button size="sm"><Edit className="h-4 w-4" /> Düzenle</Button>
            <Dropdown
              trigger={
                <Button variant="outline" size="icon-sm" aria-label="Daha fazla">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              }
            >
              <DropdownItem>Maaş Geçmişi</DropdownItem>
              <DropdownItem>Yöneticiyi Değiştir</DropdownItem>
              <DropdownItem>Pozisyon Değiştir</DropdownItem>
              <DropdownSeparator />
              <DropdownItem>İzin Ver</DropdownItem>
              <DropdownItem destructive>Çıkış Süreci Başlat</DropdownItem>
            </Dropdown>
          </>
        }
      />

      {/* Profile Hero */}
      <Card className="mb-5 overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-primary/20 via-primary/10 to-info/10" />
        <div className="px-5 pb-5 -mt-12">
          <div className="flex items-end gap-5 flex-wrap">
            <Avatar name={employee.fullName} size="xl" className="ring-4 ring-card" />
            <div className="flex-1 min-w-[240px]">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-semibold tracking-tight">{employee.fullName}</h2>
                <StatusBadge status={employee.status} />
                {employee.disciplinaryActions.length > 0 && (
                  <Badge variant="warning" size="sm"><AlertTriangle className="h-3 w-3" /> {employee.disciplinaryActions.length} disiplin</Badge>
                )}
              </div>
              <div className="text-sm text-muted-foreground mt-1">{employee.positionTitle} · {employee.departmentName}</div>
              <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground flex-wrap">
                <span className="inline-flex items-center gap-1"><Mail className="h-3 w-3" /> {employee.email}</span>
                <span className="inline-flex items-center gap-1"><Phone className="h-3 w-3" /> {employee.phone}</span>
                <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {employee.workLocation}</span>
                <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" /> {tenureFromDate(employee.startDate)} kıdem</span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Sicil No</div>
              <div className="text-base font-semibold tabular-nums">#{employee.registryNo}</div>
            </div>
          </div>
        </div>
      </Card>

      {/* Quick stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Yıllık İzin Hakkı</div>
          <div className="text-lg font-semibold tabular-nums mt-1">{myBalance?.yillikKalan ?? 0} <span className="text-xs text-muted-foreground font-normal">/ {myBalance?.yillikHak ?? 0} gün kaldı</span></div>
          <Progress value={(myBalance?.yillikKullanilan ?? 0) / Math.max(1, myBalance?.yillikHak ?? 0) * 100} className="mt-2" />
        </div>
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Yetkinlik</div>
          <div className="text-lg font-semibold tabular-nums mt-1">{skills.length} <span className="text-xs text-muted-foreground font-normal">beceri</span></div>
          <div className="text-[11px] text-muted-foreground mt-1">{skills.filter((s) => s.certified).length} sertifikalı</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Performans</div>
          <div className="text-lg font-semibold tabular-nums mt-1">{myReviews[0]?.overallScore ?? "—"} <span className="text-xs text-muted-foreground font-normal">/ 100</span></div>
          <div className="text-[11px] text-muted-foreground mt-1">{myReviews[0]?.period ?? "Bekleniyor"}</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Eğitim Tamamlama</div>
          <div className="text-lg font-semibold tabular-nums mt-1">{myTrainings.filter((t) => t.status === "tamamlandi").length} <span className="text-xs text-muted-foreground font-normal">/ {myTrainings.length}</span></div>
          <Progress value={(myTrainings.filter((t) => t.status === "tamamlandi").length / Math.max(1, myTrainings.length)) * 100} className="mt-2" variant="success" />
        </div>
      </div>

      <Tabs defaultValue="ozet">
        <TabsList className="w-full overflow-x-auto">
          <TabsTrigger value="ozet">Özet</TabsTrigger>
          <TabsTrigger value="kimlik">Kimlik & İletişim</TabsTrigger>
          <TabsTrigger value="istihdam">İstihdam</TabsTrigger>
          <TabsTrigger value="mali">Mali</TabsTrigger>
          <TabsTrigger value="egitim">Eğitim & Sertifika</TabsTrigger>
          <TabsTrigger value="yetkinlik">Yetkinlik</TabsTrigger>
          <TabsTrigger value="saglik">Sağlık & İSG</TabsTrigger>
          <TabsTrigger value="aile">Aile</TabsTrigger>
          <TabsTrigger value="belgeler">Belgeler</TabsTrigger>
          <TabsTrigger value="disiplin">Disiplin</TabsTrigger>
          <TabsTrigger value="izin">İzin Geçmişi</TabsTrigger>
          <TabsTrigger value="bordro">Bordro</TabsTrigger>
        </TabsList>

        <TabsContent value="ozet">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <SectionCard title="Hızlı Bilgiler">
              <InfoRow icon={<Briefcase className="h-4 w-4" />} label="Pozisyon" value={employee.positionTitle} />
              <InfoRow icon={<Building className="h-4 w-4" />} label="Departman" value={employee.departmentName} />
              <InfoRow icon={<MapPin className="h-4 w-4" />} label="Çalışma Yeri" value={employee.workLocation} />
              <InfoRow icon={<Calendar className="h-4 w-4" />} label="İşe Giriş" value={`${formatDateTR(employee.startDate)} (${tenureFromDate(employee.startDate)})`} />
              <InfoRow icon={<Users className="h-4 w-4" />} label="Yönetici" value={employee.managerName ?? "—"} />
              {employee.defaultMachine && <InfoRow icon={<Cog className="h-4 w-4" />} label="Varsayılan Makine" value={employee.defaultMachine} />}
            </SectionCard>

            <SectionCard title="Üretim Bilgileri" description="PDKS / NFC / Makine">
              {employee.nfcCardNo && <InfoRow icon={<CreditCard className="h-4 w-4" />} label="NFC Kart No" value={employee.nfcCardNo} />}
              {employee.biometricId && <InfoRow icon={<BadgeCheck className="h-4 w-4" />} label="Biyometrik ID" value={employee.biometricId} />}
              <InfoRow icon={<Cog className="h-4 w-4" />} label="Varsayılan Makine" value={employee.defaultMachine ?? "—"} />
              <InfoRow icon={<Award className="h-4 w-4" />} label="Yetkin Olduğu Beceri" value={skills.filter((s) => s.level >= 2).length} />
              <InfoRow icon={<Calendar className="h-4 w-4" />} label="İSG Eğitim Geçerlilik" value={employee.ohsTrainingValidUntil ? formatDateTR(employee.ohsTrainingValidUntil) : "—"} />
            </SectionCard>

            <SectionCard title="Acil Durum İletişim">
              {employee.emergencyContact ? (
                <>
                  <InfoRow icon={<Users className="h-4 w-4" />} label="Adı Soyadı" value={employee.emergencyContact.fullName} />
                  <InfoRow icon={<Heart className="h-4 w-4" />} label="Yakınlık" value={employee.emergencyContact.relation} />
                  <InfoRow icon={<Phone className="h-4 w-4" />} label="Telefon" value={employee.emergencyContact.phone} />
                </>
              ) : (
                <div className="text-sm text-muted-foreground">Tanımlı değil</div>
              )}
            </SectionCard>
          </div>
        </TabsContent>

        <TabsContent value="kimlik">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SectionCard title="Kimlik Bilgileri">
              <InfoRow icon={<CreditCard className="h-4 w-4" />} label="TC Kimlik" value={`***** ${employee.tcKimlik.slice(-4)}`} />
              <InfoRow icon={<Cake className="h-4 w-4" />} label="Doğum Tarihi" value={`${formatDateTR(employee.birthDate)} (${employee.birthPlace ?? ""})`} />
              <InfoRow icon={<Users className="h-4 w-4" />} label="Cinsiyet" value={employee.gender === "erkek" ? "Erkek" : employee.gender === "kadin" ? "Kadın" : "—"} />
              <InfoRow icon={<Heart className="h-4 w-4" />} label="Medeni Durum" value={
                employee.maritalStatus === "evli" ? "Evli" :
                employee.maritalStatus === "bekar" ? "Bekar" :
                employee.maritalStatus === "bosanmis" ? "Boşanmış" : "Dul"
              } />
              <InfoRow icon={<Heart className="h-4 w-4" />} label="Kan Grubu" value={employee.bloodType ?? "—"} />
              <InfoRow icon={<MapPin className="h-4 w-4" />} label="Uyruk" value={employee.nationality} />
            </SectionCard>

            <SectionCard title="İletişim Bilgileri">
              <InfoRow icon={<Mail className="h-4 w-4" />} label="Kurumsal E-posta" value={employee.email} />
              <InfoRow icon={<Phone className="h-4 w-4" />} label="Telefon" value={employee.phone} />
              <InfoRow icon={<Phone className="h-4 w-4" />} label="Cep Telefonu" value={employee.mobilePhone ?? "—"} />
              <InfoRow icon={<MapPin className="h-4 w-4" />} label="Adres" value={`${employee.address}, ${employee.district ?? ""} / ${employee.city}`} />
            </SectionCard>
          </div>
        </TabsContent>

        <TabsContent value="istihdam">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SectionCard title="Pozisyon & Organizasyon">
              <InfoRow icon={<Briefcase className="h-4 w-4" />} label="Pozisyon" value={employee.positionTitle} />
              <InfoRow icon={<Building className="h-4 w-4" />} label="Departman" value={employee.departmentName} />
              <InfoRow icon={<Users className="h-4 w-4" />} label="Yönetici" value={employee.managerName ?? "—"} />
              <InfoRow icon={<MapPin className="h-4 w-4" />} label="Çalışma Yeri" value={employee.workLocation} />
            </SectionCard>
            <SectionCard title="Sözleşme Bilgileri">
              <InfoRow icon={<FileText className="h-4 w-4" />} label="Sözleşme Tipi" value={
                employee.contract.type === "belirsiz_sureli" ? "Belirsiz Süreli" :
                employee.contract.type === "belirli_sureli" ? "Belirli Süreli" :
                employee.contract.type === "kismi_sureli" ? "Kısmi Süreli" :
                employee.contract.type === "stajyer" ? "Stajyer" : "Deneme"
              } />
              <InfoRow icon={<Calendar className="h-4 w-4" />} label="Başlangıç" value={formatDateTR(employee.contract.startDate)} />
              {employee.contract.endDate && <InfoRow icon={<Calendar className="h-4 w-4" />} label="Bitiş" value={formatDateTR(employee.contract.endDate)} />}
              <InfoRow icon={<Calendar className="h-4 w-4" />} label="Haftalık Saat" value={`${employee.contract.weeklyHours} saat`} />
              <InfoRow icon={<MapPin className="h-4 w-4" />} label="İşyeri" value={employee.contract.workplace} />
            </SectionCard>
          </div>
        </TabsContent>

        <TabsContent value="mali">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SectionCard title="Maaş & Yan Haklar">
              <InfoRow icon={<CreditCard className="h-4 w-4" />} label="Brüt Maaş" value={formatTRY(employee.salary.grossSalary)} />
              <InfoRow icon={<CreditCard className="h-4 w-4" />} label="Net Maaş (Yaklaşık)" value={formatTRY(employee.salary.netSalary)} />
              <InfoRow icon={<BadgeCheck className="h-4 w-4" />} label="Performans Primi" value={employee.salary.premiumEligible ? "Hak ediyor" : "—"} />
              <InfoRow icon={<BadgeCheck className="h-4 w-4" />} label="Fazla Mesai" value={employee.salary.overtimeEligible ? "Hak ediyor" : "—"} />
              <InfoRow icon={<Building className="h-4 w-4" />} label="Maliyet Merkezi" value={employee.salary.costCenter ?? "—"} />
            </SectionCard>
            <SectionCard title="Banka Bilgileri">
              <InfoRow icon={<Building className="h-4 w-4" />} label="Banka" value={employee.salary.bankName ?? "—"} />
              <InfoRow icon={<CreditCard className="h-4 w-4" />} label="IBAN" value={employee.salary.bankIban ?? "—"} />
            </SectionCard>
          </div>
        </TabsContent>

        <TabsContent value="egitim">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <SectionCard title="Eğitim Geçmişi">
              <InfoRow icon={<GraduationCap className="h-4 w-4" />} label="Seviye" value={
                employee.educationLevel === "lisans" ? "Lisans" :
                employee.educationLevel === "yuksek_lisans" ? "Yüksek Lisans" :
                employee.educationLevel === "lise" ? "Lise" :
                employee.educationLevel === "onlisans" ? "Önlisans" :
                employee.educationLevel === "ilkogretim" ? "İlköğretim" : "Doktora"
              } />
              <InfoRow icon={<FileText className="h-4 w-4" />} label="Detay" value={employee.educationDetails ?? "—"} />
            </SectionCard>
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Aldığı Eğitimler</CardTitle>
                <CardDescription>İSG, kalite, mesleki vs.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {myTrainings.length === 0 && <div className="text-sm text-muted-foreground">Kayıtlı eğitim yok.</div>}
                  {myTrainings.map((t) => (
                    <div key={t.id} className="flex items-center gap-3 p-3 border border-border/60 rounded-md">
                      <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center">
                        <GraduationCap className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{t.programTitle}</div>
                        <div className="text-xs text-muted-foreground">
                          {t.completedAt ? `${formatDateTR(t.completedAt)} tamamlandı` : "Devam ediyor"}
                          {t.validUntil && ` · ${formatDateTR(t.validUntil)}'a kadar geçerli`}
                        </div>
                      </div>
                      <StatusBadge status={t.status} />
                      {t.score && <Badge variant="outline" size="sm">{t.score}/100</Badge>}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="yetkinlik">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Yetkinlik Profili</CardTitle>
                  <CardDescription>Personelin makine, operasyon ve genel yetkinlikleri</CardDescription>
                </div>
                <Button size="sm"><Plus className="h-4 w-4" /> Yetkinlik Ekle</Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {skills.map((s) => {
                  const expired = s.certificateExpiresAt && new Date(s.certificateExpiresAt) < new Date();
                  return (
                    <div key={s.id} className="rounded-md border border-border/60 p-3 flex items-center gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">{s.skill.name}</span>
                          {s.certified && (
                            <Badge variant={expired ? "danger" : "success"} size="sm">
                              <BadgeCheck className="h-3 w-3" /> {expired ? "Süresi Dolmuş" : "Sertifikalı"}
                            </Badge>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {s.skill.category === "makine" ? "Makine" : s.skill.category === "operasyon" ? "Operasyon" : s.skill.category}
                          {s.certificateExpiresAt && ` · ${formatDateTR(s.certificateExpiresAt)}`}
                        </div>
                        <div className="flex items-center gap-1 mt-2">
                          {[1,2,3,4].map((lvl) => (
                            <div key={lvl} className={`h-1.5 flex-1 rounded-full ${s.level >= lvl ? skillLevelColors[lvl] : "bg-muted"}`} />
                          ))}
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-1">{skillLevelLabels[s.level]}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="saglik">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SectionCard title="Sağlık Durumu">
              <InfoRow icon={<Heart className="h-4 w-4" />} label="Kan Grubu" value={employee.bloodType ?? "—"} />
              <InfoRow icon={<FileText className="h-4 w-4" />} label="Sağlık Raporu" value={employee.hasHealthReport ? "Mevcut" : "Yok"} />
              <InfoRow icon={<Calendar className="h-4 w-4" />} label="Rapor Geçerlilik" value={employee.healthReportExpiresAt ? formatDateTR(employee.healthReportExpiresAt) : "—"} />
              <InfoRow icon={<Calendar className="h-4 w-4" />} label="Son Muayene" value={employee.lastHealthCheckAt ? formatDateTR(employee.lastHealthCheckAt) : "—"} />
              <InfoRow icon={<AlertTriangle className="h-4 w-4" />} label="Alerjiler" value={employee.knownAllergies ?? "Bildirilen yok"} />
              <InfoRow icon={<AlertTriangle className="h-4 w-4" />} label="Engelli Durumu" value={employee.disability ?? "Yok"} />
            </SectionCard>
            <SectionCard title="İSG Eğitim & Sertifika">
              <InfoRow icon={<ShieldAlert className="h-4 w-4" />} label="İSG Geçerlilik" value={employee.ohsTrainingValidUntil ? formatDateTR(employee.ohsTrainingValidUntil) : "—"} />
              <InfoRow icon={<BadgeCheck className="h-4 w-4" />} label="Aktif Sertifika" value={skills.filter((s) => s.certified).length} />
              <InfoRow icon={<AlertTriangle className="h-4 w-4" />} label="Yaklaşan Bitişler" value={skills.filter((s) => s.certificateExpiresAt && new Date(s.certificateExpiresAt) > new Date() && new Date(s.certificateExpiresAt).getTime() - Date.now() < 60 * 86400000).length} />
            </SectionCard>
          </div>
        </TabsContent>

        <TabsContent value="aile">
          <SectionCard title="Aile Bilgileri" action={<Button size="sm" variant="outline"><Plus className="h-4 w-4" /> Üye Ekle</Button>}>
            {employee.family.length === 0 ? (
              <div className="text-sm text-muted-foreground">Aile bilgisi tanımlı değil.</div>
            ) : (
              <div className="space-y-2">
                {employee.family.map((f, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-md border border-border/60">
                    <Avatar name={f.fullName} size="md" />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm">{f.fullName}</div>
                      <div className="text-xs text-muted-foreground capitalize">{f.relation}{f.birthDate && ` · ${formatDateTR(f.birthDate)}`}</div>
                    </div>
                    {f.isDependent && <Badge variant="info" size="sm">Bakmakla Yükümlü</Badge>}
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="belgeler">
          <SectionCard title="Belge Arşivi" action={<Button size="sm"><Plus className="h-4 w-4" /> Belge Yükle</Button>}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {employee.documents.map((doc) => {
                const expired = doc.expiresAt && new Date(doc.expiresAt) < new Date();
                return (
                  <div key={doc.id} className="flex items-center gap-3 p-3 rounded-md border border-border/60">
                    <div className="h-10 w-10 rounded-md bg-info/10 text-info flex items-center justify-center">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate">{doc.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {formatDateTR(doc.uploadedAt)}
                        {doc.expiresAt && ` · Geçerlilik: ${formatDateTR(doc.expiresAt)}`}
                      </div>
                    </div>
                    {expired && <Badge variant="danger" size="sm">Süresi Doldu</Badge>}
                    <Button variant="ghost" size="icon-sm"><Download className="h-4 w-4" /></Button>
                  </div>
                );
              })}
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="disiplin">
          <SectionCard title="Disiplin Kayıtları" action={<Button size="sm" variant="outline"><Plus className="h-4 w-4" /> Kayıt Ekle</Button>}>
            {employee.disciplinaryActions.length === 0 ? (
              <div className="text-sm text-muted-foreground">Disiplin kaydı bulunmuyor.</div>
            ) : (
              <div className="space-y-2">
                {employee.disciplinaryActions.map((d) => (
                  <div key={d.id} className="flex items-start gap-3 p-3 rounded-md border border-border/60">
                    <div className="h-9 w-9 rounded-md bg-warning/15 text-warning-foreground flex items-center justify-center">
                      <AlertTriangle className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{d.reason}</span>
                        <Badge variant="warning" size="sm">{d.type === "ihtar" ? "İhtar" : d.type === "uyari" ? "Uyarı" : d.type === "ceza" ? "Ceza" : "Takdir"}</Badge>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">{formatDateTR(d.date)} · {d.decidedBy}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="izin">
          <SectionCard
            title="İzin Geçmişi"
            description={`Yıllık: ${myBalance?.yillikKalan ?? 0} / ${myBalance?.yillikHak ?? 0} kalan`}
            action={<Button size="sm"><Plus className="h-4 w-4" /> Yeni İzin Talebi</Button>}
          >
            <div className="space-y-2">
              {myLeaves.length === 0 ? (
                <div className="text-sm text-muted-foreground">Kayıt yok.</div>
              ) : myLeaves.map((l) => (
                <div key={l.id} className="flex items-center gap-3 p-3 rounded-md border border-border/60">
                  <div className="h-9 w-9 rounded-md bg-info/10 text-info flex items-center justify-center">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm">
                      {l.type === "yillik" ? "Yıllık İzin" : l.type === "raporlu" ? "Raporlu" : l.type === "mazeret" ? "Mazeret" : l.type}
                      <span className="text-muted-foreground font-normal"> · {l.totalDays} gün</span>
                    </div>
                    <div className="text-xs text-muted-foreground">{formatDateTR(l.startDate)} → {formatDateTR(l.endDate)}{l.reason && ` · ${l.reason}`}</div>
                  </div>
                  <StatusBadge status={l.status} />
                </div>
              ))}
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="bordro">
          <SectionCard title="Bordro Geçmişi" description="Son aylar">
            <div className="space-y-2">
              {myPayrolls.length === 0 && <div className="text-sm text-muted-foreground">Henüz bordro yok.</div>}
              {myPayrolls.map((p) => (
                <div key={p.id} className="flex items-center gap-3 p-3 rounded-md border border-border/60">
                  <div className="h-9 w-9 rounded-md bg-success/10 text-success flex items-center justify-center">
                    <CreditCard className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm">{p.period}</div>
                    <div className="text-xs text-muted-foreground">{p.workedDays} gün çalışma · {p.overtimeHours} saat fazla mesai</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-sm tabular-nums">{formatTRY(p.netTotal)}</div>
                    <div className="text-[11px] text-muted-foreground">Brüt {formatTRY(p.grossTotal)}</div>
                  </div>
                  <StatusBadge status={p.status} />
                  <Button variant="ghost" size="icon-sm"><Download className="h-4 w-4" /></Button>
                </div>
              ))}
            </div>
          </SectionCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}
