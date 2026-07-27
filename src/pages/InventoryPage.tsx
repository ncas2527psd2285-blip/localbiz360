import React from "react";
import InventoryAlerts from "../components/InventoryAlerts";
import { TenantBusiness } from "../types";

interface InventoryPageProps {
  tenant: TenantBusiness;
  onRefresh: () => void;
}

export const InventoryPage: React.FC<InventoryPageProps> = (props) => {
  return <InventoryAlerts {...props} />;
};

export default InventoryPage;
