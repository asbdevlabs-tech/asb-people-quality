import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Download, Plus, Filter, X, Mail, Phone, MapPin, MoreVertical, Eye } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { FilterBar } from "@/components/shared/filter-bar";
import { DataTable, type Column } from "@/components/shared/data-table";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { StatusBadge } from "@/components/shared/status-badge";
import { Dropdown, DropdownItem, DropdownSeparator, DropdownLabel } from "@/components/ui/dropdown";
import { employees, departments } from "@/data";
import { tenureFromDate, formatTRY } from "@/lib/utils";
import type { Employee } from "@/types";

export function EmployeeListPage() {
  const navigate = useNavigate();
  const [search, setSearch] = React.useState("");
  const [dept, setDept] = React.useState("all");
  const [status, setStatus] = React.useState("all");
  const [emp, setEmp] = React.useState("all");
  const [location, setLocation] = React.useState("all");
  const [showFilters, setShowFilters] = React.useState(true);

  const locations = Array.from(new Set(employees.map((e) => e.workLocation)));

  const filtered = React.useMemo(() => {
    const q = search.trim().toLocaleLowerCase("tr");
    return employees.filter((e) => {
      if (q) {
        const t = `${e.fullName} ${e.email} ${e.positionTitle} ${e.registryNo} ${e.tcKimlik}`.toLocaleLowerCase("tr");
        if (!t.includes(q)) return false;
      }
      if (dept !== "all" && e.departmentId !== dept) return false;
      if (status !== "all" && e.status !== status) return false;
      if (emp !== "all" && e.employmentType !== emp) return false;
      if (location !== "all" && e.workLocation !== location) return false;
      return true;
    });
  }, [search, dept, status, emp, location]);

  const columns: Column<Employee>[] = [
    {
      key: "name",
      header: "Personel",
      sortable: true,
      sortKey: (r) => r.fullName,
      cell: (r) => (
        <div className="flex items-center gap-3 min-w-0">
          <Avatar name={r.fullName} size="md" src={r.avatarUrl} />
          <div className="min-w-0">
            <Link to={`/hr/employees/${r.id}`} className="font-medium text-foreground hover:text-primary block truncate">
              {r.fullName}
            </Link>
            <div className="text-xs text-muted-foreground truncate">
              <span className="tabular-nums">#{r.registryNo}</span> · {r.positionTitle}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "department",
      header: "Departman",
      sortable: true,
      sortKey: (r) => r.departmentName,
      cell: (r) => <span className="text-sm">{r.departmentName}</span>,
    },
    {
      key: "location",
      header: "Çalışma Yeri",
      sortable: true,
      sortKey: (r) => r.workLocation,
      cell: (r) => (
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3" />
          {r.workLocation}
        </span>
      ),
    },
    {
      key: "employmentType",
      header: "İstihdam",
      cell: (r) => <Badge variant="outline" size="sm">{
        r.employmentType === "tam_zamanli" ? "Tam Zamanlı" :
        r.employmentType === "yarim_zamanli" ? "Yarı Zamanlı" :
        r.employmentType === "stajyer" ? "Stajyer" :
        r.employmentType === "tasero" ? "Taşeron" :
        "Sezonluk"
      }</Badge>,
    },
    {
      key: "tenure",
      header: "Kıdem",
      sortable: true,
      sortKey: (r) => new Date(r.startDate).getTime(),
      cell: (r) => <span className="text-sm tabular-nums">{tenureFromDate(r.startDate)}</span>,
    },
    {
      key: "salary",
      header: "Brüt Maaş",
      align: "right",
      sortable: true,
      sortKey: (r) => r.salary.grossSalary,
      cell: (r) => <span className="text-sm tabular-nums">{formatTRY(r.salary.grossSalary)}</span>,
    },
    {
      key: "status",
      header: "Durum",
      sortable: true,
      sortKey: (r) => r.status,
      cell: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: "actions",
      header: "",
      align: "right",
      cell: (r) => (
        <Dropdown
          trigger={
            <button type="button" className="h-7 w-7 rounded-md hover:bg-accent inline-flex items-center justify-center text-muted-foreground" onClick={(e) => e.stopPropagation()}>
              <MoreVertical className="h-4 w-4" />
            </button>
          }
        >
          <DropdownItem onClick={() => navigate(`/hr/employees/${r.id}`)}><Eye className="h-3.5 w-3.5 text-muted-foreground" /> Detayları Gör</DropdownItem>
          <DropdownItem><Mail className="h-3.5 w-3.5 text-muted-foreground" /> Mail Gönder</DropdownItem>
          <DropdownItem><Phone className="h-3.5 w-3.5 text-muted-foreground" /> Aramaya Ekle</DropdownItem>
          <DropdownSeparator />
          <DropdownItem destructive>Pasifleştir</DropdownItem>
        </Dropdown>
      ),
    },
  ];

  const activeCount = filtered.filter((e) => e.status === "aktif").length;
  const ayrildi = filtered.filter((e) => e.status === "ayrildi").length;

  return (
    <div>
      <PageHeader
        title="Personel Özlük Yönetimi"
        description="Tüm çalışanlarınızın bilgilerini görüntüleyin, filtreleyin ve yönetin."
        breadcrumbs={[{ label: "İK", to: "/hr" }, { label: "Personel" }]}
        actions={
          <>
            <Button variant="outline" size="sm"><Download className="h-4 w-4" /> Excel'e Aktar</Button>
            <Button size="sm"><Plus className="h-4 w-4" /> Yeni Personel</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Toplam</div>
          <div className="text-xl font-semibold tabular-nums mt-1">{filtered.length}</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Aktif</div>
          <div className="text-xl font-semibold tabular-nums mt-1 text-success">{activeCount}</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="text-xs text-muted-foreground uppercase tracking-wide font-medium">İzinli</div>
          <div className="text-xl font-semibold tabular-nums mt-1 text-warning-foreground">{filtered.filter((e) => e.status === "izinli").length}</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Ayrılan</div>
          <div className="text-xl font-semibold tabular-nums mt-1 text-muted-foreground">{ayrildi}</div>
        </div>
      </div>

      <FilterBar
        search={{ value: search, onChange: setSearch, placeholder: "Ad, sicil, TC, e-posta veya unvan ara…" }}
        rightSlot={
          <Button variant="outline" size="sm" onClick={() => setShowFilters((v) => !v)}>
            <Filter className="h-4 w-4" />
            {showFilters ? "Filtreleri Gizle" : "Filtreler"}
          </Button>
        }
      />

      {showFilters && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
          <Select value={dept} onChange={(e) => setDept(e.target.value)}>
            <option value="all">Tüm Departmanlar</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </Select>
          <Select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">Tüm Durumlar</option>
            <option value="aktif">Aktif</option>
            <option value="izinli">İzinli</option>
            <option value="askida">Askıda</option>
            <option value="ayrildi">Ayrıldı</option>
          </Select>
          <Select value={emp} onChange={(e) => setEmp(e.target.value)}>
            <option value="all">Tüm İstihdam Türleri</option>
            <option value="tam_zamanli">Tam Zamanlı</option>
            <option value="yarim_zamanli">Yarı Zamanlı</option>
            <option value="stajyer">Stajyer</option>
            <option value="tasero">Taşeron</option>
          </Select>
          <Select value={location} onChange={(e) => setLocation(e.target.value)}>
            <option value="all">Tüm Lokasyonlar</option>
            {locations.map((l) => <option key={l} value={l}>{l}</option>)}
          </Select>
        </div>
      )}

      {(dept !== "all" || status !== "all" || emp !== "all" || location !== "all" || search) && (
        <div className="flex items-center gap-2 mb-3 text-xs">
          <span className="text-muted-foreground">Aktif filtreler:</span>
          <button onClick={() => { setDept("all"); setStatus("all"); setEmp("all"); setLocation("all"); setSearch(""); }} className="inline-flex items-center gap-1 text-primary hover:underline">
            <X className="h-3 w-3" /> Temizle
          </button>
        </div>
      )}

      <DataTable
        data={filtered}
        columns={columns}
        rowKey={(r) => r.id}
        pagination={{ pageSize: 12 }}
        initialSort={{ key: "name", dir: "asc" }}
        onRowClick={(r) => navigate(`/hr/employees/${r.id}`)}
      />
    </div>
  );
}
