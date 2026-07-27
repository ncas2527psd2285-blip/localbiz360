import { Router } from "express";
import {
  listPublicStores,
  getPublicStore,
  registerStoreCustomer,
  loginStoreCustomer,
  createStoreOrder,
  addStoreReview,
  getPlatformAdminData,
  updateBusinessStatus,
  deleteBusiness,
  purgeBusinessStorage,
} from "../controllers/publicController";

const router = Router();

// Public shopping storefront routes
router.get("/public/stores", listPublicStores);
router.get("/public/stores/:id", getPublicStore);
router.post("/public/stores/:id/customers/register", registerStoreCustomer);
router.post("/public/stores/:id/customers/login", loginStoreCustomer);
router.post("/public/stores/:id/orders", createStoreOrder);
router.post("/public/stores/:id/reviews", addStoreReview);

// SaaS platform administrative routes
router.get("/admin/platform", getPlatformAdminData);
router.put("/admin/businesses/:id", updateBusinessStatus);
router.delete("/admin/businesses/:id", deleteBusiness);
router.post("/admin/businesses/:id/purge-storage", purgeBusinessStorage);

export default router;
