import { Router } from "express";
import { getTenant } from "../middleware/getTenant";
import { askAI, getForecast } from "../controllers/aiController";

const router = Router();

router.use(getTenant);

router.post("/chat", askAI);
router.post("/chatbot", askAI);
router.get("/forecast", getForecast);

export default router;
