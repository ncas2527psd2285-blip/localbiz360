import { Router } from "express";
import { getTenant } from "../middleware/getTenant";
import {
  listEmployees,
  markAttendance,
  requestLeave,
  actionLeave,
} from "../controllers/employeeController";

const router = Router();

router.use(getTenant);

router.get("/", listEmployees);
router.post("/attendance", markAttendance);
router.post("/leave", requestLeave);
router.post("/leave-action", actionLeave);

export default router;
