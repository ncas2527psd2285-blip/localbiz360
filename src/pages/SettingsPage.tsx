import React from "react";
import WebsiteBuilder from "../components/WebsiteBuilder";
import { TenantBusiness } from "../types";

interface SettingsPageProps {
  tenant: TenantBusiness;
  onRefresh: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = (props) => {
  return <WebsiteBuilder {...props} />;
};

export default SettingsPage;
