import React from "react";
import OrdersManager from "../components/OrdersManager";
import { TenantBusiness } from "../types";

export const OrdersPage: React.FC<{ tenant: TenantBusiness; onRefresh: () => void }> = (props) => (
  <OrdersManager {...props} />
);

export default OrdersPage;
