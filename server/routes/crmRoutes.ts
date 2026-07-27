import { Router } from "express";
import { getTenant } from "../middleware/getTenant";
import {
  listLeads,
  createLead,
  updateLeadStatus,
  listCampaigns,
  createCampaign,
  listCoupons,
  createCoupon,
} from "../controllers/crmController";

const router = Router();

router.use(getTenant);

router.get("/leads", listLeads);
router.post("/leads", createLead);
router.put("/leads/:id/status", updateLeadStatus);

router.get("/campaigns", listCampaigns);
router.post("/campaigns", createCampaign);

router.get("/coupons", listCoupons);
router.post("/coupons", createCoupon);

export default router;
