import { Router } from "express";
import { getTenant } from "../middleware/getTenant";
import {
  listMarketplaceOrders,
  simulateMarketplaceOrder,
  simulateManual,
  updateMarketplaceOrderStatus,
} from "../controllers/orderController";

const router = Router();

router.use(getTenant);

// Marketplace orders list
router.get("/marketplace/orders", listMarketplaceOrders);

// Marketplace simulation
router.post("/marketplace/orders/simulate", simulateMarketplaceOrder);

// Manual simulation
router.post("/orders/simulate-manual", simulateManual);

// Order status update
router.put("/orders/:id/status", updateMarketplaceOrderStatus);

export default router;
