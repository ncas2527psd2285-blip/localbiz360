import { Router } from "express";
import { getTenant } from "../middleware/getTenant";
import {
  listCustomers,
  createCustomer,
  updateCustomerProfile,
  deleteCustomerProfile,
} from "../controllers/customerController";

const router = Router();

router.use(getTenant);

router.get("/", listCustomers);
router.post("/", createCustomer);
router.put("/:id", updateCustomerProfile);
router.delete("/:id", deleteCustomerProfile);

export default router;
