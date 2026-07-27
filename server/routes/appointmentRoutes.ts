import { Router } from "express";
import { getTenant } from "../middleware/getTenant";
import {
  listAppointments,
  createAppointment,
  updateAppointmentDetails,
  deleteAppointmentDetails,
} from "../controllers/appointmentController";

const router = Router();

router.use(getTenant);

router.get("/", listAppointments);
router.post("/", createAppointment);
router.put("/:id", updateAppointmentDetails);
router.delete("/:id", deleteAppointmentDetails);

export default router;
