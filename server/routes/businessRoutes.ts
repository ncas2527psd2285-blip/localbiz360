import { Router } from "express";
import { getTenant } from "../middleware/getTenant";
import {
  listBusinesses,
  getDashboard,
  connectIntegration,
  disconnectIntegration,
  replyReview,
  updateSettings,
} from "../controllers/businessController";

const router = Router();

// GET list of all businesses for tenant switcher (public/shared)
router.get("/businesses", listBusinesses);

// Under getTenant context
router.get("/dashboard", getTenant, getDashboard);
router.put("/settings", getTenant, updateSettings);
router.post("/integrations/:id/connect", getTenant, connectIntegration);
router.post("/integrations/:id/disconnect", getTenant, disconnectIntegration);
router.post("/integrations/google/reply-review", getTenant, replyReview);

export default router;
