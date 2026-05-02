import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import { AppLayout } from "@/components/layout/app-layout";
import { LoginPage } from "@/pages/auth/login";
import { ProtectedRoute } from "./protected";

// HR pages
import { HrDashboard } from "@/pages/hr/dashboard";
import { EmployeeListPage } from "@/pages/hr/employee-list";
import { EmployeeDetailPage } from "@/pages/hr/employee-detail";
import { LeavesPage } from "@/pages/hr/leaves";
import { ShiftsPage } from "@/pages/hr/shifts";
import { CompetencyPage } from "@/pages/hr/competency";
import { PdksPage } from "@/pages/hr/pdks";
import { PayrollPage } from "@/pages/hr/payroll";
import { RecruitmentPage } from "@/pages/hr/recruitment";
import { PerformancePage } from "@/pages/hr/performance";
import { TrainingPage } from "@/pages/hr/training";
import { OhsPage } from "@/pages/hr/ohs";
import { CareerPage } from "@/pages/hr/career";
import { OffboardingPage } from "@/pages/hr/offboarding";
import { AnalyticsPage } from "@/pages/hr/analytics";
import { SelfServicePage } from "@/pages/hr/self-service";

// Quality pages
import { QualityDashboard } from "@/pages/quality/dashboard";
import { InspectionsPage } from "@/pages/quality/inspections";
import { ControlPlansPage } from "@/pages/quality/control-plans";
import { NcrPage } from "@/pages/quality/ncr";
import { QuarantinePage } from "@/pages/quality/quarantine";
import { CapaPage } from "@/pages/quality/capa";
import { EightDPage } from "@/pages/quality/eight-d";
import { SuppliersPage } from "@/pages/quality/suppliers";
import { AiVisionPage } from "@/pages/quality/ai-vision";

// Production
import { ProductionDashboard } from "@/pages/production/dashboard";
import { ProductionOrdersPage } from "@/pages/production/orders";
import { MachinesPage } from "@/pages/production/machines";

// Settings
import { SettingsPage } from "@/pages/settings/general";
import { RolesPage } from "@/pages/settings/roles";
import { OrganizationPage } from "@/pages/settings/organization";

const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    element: <ProtectedRoute><AppLayout /></ProtectedRoute>,
    children: [
      { path: "/", element: <Navigate to="/hr" replace /> },
      // HR
      { path: "/hr", element: <HrDashboard /> },
      { path: "/hr/employees", element: <EmployeeListPage /> },
      { path: "/hr/employees/:id", element: <EmployeeDetailPage /> },
      { path: "/hr/leaves", element: <LeavesPage /> },
      { path: "/hr/shifts", element: <ShiftsPage /> },
      { path: "/hr/competency", element: <CompetencyPage /> },
      { path: "/hr/pdks", element: <PdksPage /> },
      { path: "/hr/payroll", element: <PayrollPage /> },
      { path: "/hr/recruitment", element: <RecruitmentPage /> },
      { path: "/hr/performance", element: <PerformancePage /> },
      { path: "/hr/training", element: <TrainingPage /> },
      { path: "/hr/ohs", element: <OhsPage /> },
      { path: "/hr/career", element: <CareerPage /> },
      { path: "/hr/offboarding", element: <OffboardingPage /> },
      { path: "/hr/analytics", element: <AnalyticsPage /> },
      { path: "/hr/self-service", element: <SelfServicePage /> },
      // Quality
      { path: "/quality", element: <QualityDashboard /> },
      { path: "/quality/inspections", element: <InspectionsPage /> },
      { path: "/quality/control-plans", element: <ControlPlansPage /> },
      { path: "/quality/ncr", element: <NcrPage /> },
      { path: "/quality/quarantine", element: <QuarantinePage /> },
      { path: "/quality/capa", element: <CapaPage /> },
      { path: "/quality/eight-d", element: <EightDPage /> },
      { path: "/quality/suppliers", element: <SuppliersPage /> },
      { path: "/quality/ai-vision", element: <AiVisionPage /> },
      // Production
      { path: "/production", element: <ProductionDashboard /> },
      { path: "/production/orders", element: <ProductionOrdersPage /> },
      { path: "/production/machines", element: <MachinesPage /> },
      // Settings
      { path: "/settings", element: <SettingsPage /> },
      { path: "/settings/roles", element: <RolesPage /> },
      { path: "/settings/organization", element: <OrganizationPage /> },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
