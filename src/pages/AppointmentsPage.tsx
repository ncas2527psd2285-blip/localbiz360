import React from "react";
import AppointmentCalendar from "../components/AppointmentCalendar";
import { TenantBusiness } from "../types";

interface AppointmentsPageProps {
  tenant: TenantBusiness;
  onRefresh: () => void;
}

export const AppointmentsPage: React.FC<AppointmentsPageProps> = (props) => {
  return <AppointmentCalendar {...props} />;
};

export default AppointmentsPage;
