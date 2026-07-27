import React from "react";
import DashboardHome from "../components/DashboardHome";
import WebsiteBuilder from "../components/WebsiteBuilder";
import CustomerStorefront from "../components/CustomerStorefront";
import WebsiteCartManager from "../components/WebsiteCartManager";
import POSManager from "../components/POSManager";
import OrdersManager from "../components/OrdersManager";
import CRMManager from "../components/CRMManager";
import CustomerManager from "../components/CustomerManager";
import AppointmentCalendar from "../components/AppointmentCalendar";
import InventoryAlerts from "../components/InventoryAlerts";
import IntegrationsManager from "../components/IntegrationsManager";
import InvoicingCreator from "../components/InvoicingCreator";
import EmployeeProfiles from "../components/EmployeeProfiles";
import ReportsGenerator from "../components/ReportsGenerator";
import { TenantBusiness, AuthUser, Customer, Appointment, InventoryItem, InvoiceItem, Employee } from "../types";

interface AppRoutesProps {
  currentView: string;
  user: AuthUser;
  tenantData: TenantBusiness;
  onNavigate: (view: string) => void;
  onRefresh: () => void;
  // Handler props
  onAddCustomer: (customer: Omit<Customer, "id" | "loyaltyPoints" | "visitHistory">) => Promise<void>;
  onUpdateCustomer: (id: string, updates: Partial<Customer>) => Promise<void>;
  onDeleteCustomer: (id: string) => Promise<void>;
  onAddAppointment: (appointment: Omit<Appointment, "id" | "status">) => Promise<boolean>;
  onUpdateAppointment: (id: string, updates: Partial<Appointment>) => Promise<boolean>;
  onDeleteAppointment: (id: string) => Promise<void>;
  onAddItem: (item: Omit<InventoryItem, "id">) => Promise<void>;
  onUpdateItem: (id: string, updates: Partial<InventoryItem>) => Promise<void>;
  onDeleteItem: (id: string) => Promise<void>;
  onGenerateInvoice: (invoice: {
    customerName: string;
    items: InvoiceItem[];
    discount: number;
    taxRate: number;
    paymentMethod: "Cash" | "Card" | "Bank Transfer" | "UPI";
  }) => Promise<void>;
  onAddEmployee: (emp: { name: string; role: Employee["role"]; salary: number }) => Promise<void>;
  onUpdateAttendance: (id: string, status: Employee["status"]) => Promise<void>;
  onLeaveAction: (id: string, requestId: string, action: "Approved" | "Rejected") => Promise<void>;
  onAddLeave: (employeeId: string, duration: string, reason: string) => Promise<void>;
}

export const AppRoutes: React.FC<AppRoutesProps> = ({
  currentView,
  user,
  tenantData,
  onNavigate,
  onRefresh,
  onAddCustomer,
  onUpdateCustomer,
  onDeleteCustomer,
  onAddAppointment,
  onUpdateAppointment,
  onDeleteAppointment,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onGenerateInvoice,
  onAddEmployee,
  onUpdateAttendance,
  onLeaveAction,
  onAddLeave,
}) => {
  switch (currentView) {
    case "dashboard":
      return <DashboardHome tenant={tenantData} user={user} onNavigate={onNavigate} onRefresh={onRefresh} />;
    case "website-builder":
      return <WebsiteBuilder tenant={tenantData} onRefresh={onRefresh} />;
    case "customer-storefront":
      return <CustomerStorefront tenant={tenantData} onRefresh={onRefresh} />;
    case "website-cart":
      return <WebsiteCartManager tenant={tenantData} onRefresh={onRefresh} />;
    case "pos":
      return <POSManager tenant={tenantData} onRefresh={onRefresh} />;
    case "orders":
      return <OrdersManager tenant={tenantData} onRefresh={onRefresh} />;
    case "crm":
      return <CRMManager tenant={tenantData} onRefresh={onRefresh} />;
    case "customers":
      return (
        <CustomerManager
          customers={tenantData.customers || []}
          onAddCustomer={onAddCustomer}
          onUpdateCustomer={onUpdateCustomer}
          onDeleteCustomer={onDeleteCustomer}
        />
      );
    case "appointments":
      return (
        <AppointmentCalendar
          appointments={tenantData.appointments || []}
          employees={tenantData.employees || []}
          onAddAppointment={onAddAppointment}
          onUpdateAppointment={onUpdateAppointment}
          onDeleteAppointment={onDeleteAppointment}
          businessType={tenantData.type}
        />
      );
    case "inventory":
      return (
        <InventoryAlerts
          inventory={tenantData.inventory || []}
          onAddItem={onAddItem}
          onUpdateItem={onUpdateItem}
          onDeleteItem={onDeleteItem}
        />
      );
    case "integrations":
      return <IntegrationsManager tenant={tenantData} onRefresh={onRefresh} />;
    case "invoicing":
      return (
        <InvoicingCreator
          customers={tenantData.customers || []}
          inventory={tenantData.inventory || []}
          invoices={tenantData.invoices || []}
          onGenerateInvoice={onGenerateInvoice}
        />
      );
    case "employees":
      return (
        <EmployeeProfiles
          employees={tenantData.employees || []}
          onAddEmployee={onAddEmployee}
          onUpdateAttendance={onUpdateAttendance}
          onLeaveAction={onLeaveAction}
          onAddLeave={onAddLeave}
          userRole={user.role}
        />
      );
    case "reports":
      return <ReportsGenerator tenant={tenantData} />;
    default:
      return <DashboardHome tenant={tenantData} user={user} onNavigate={onNavigate} onRefresh={onRefresh} />;
  }
};

export default AppRoutes;
