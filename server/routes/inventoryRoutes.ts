import { Router } from "express";
import { getTenant } from "../middleware/getTenant";
import {
  listInventory,
  createInventoryItem,
  updateInventoryItemDetails,
  deleteInventoryItemDetails,
} from "../controllers/inventoryController";

const router = Router();

router.use(getTenant);

router.get("/", listInventory);
router.post("/", createInventoryItem);
router.put("/:id", updateInventoryItemDetails);
router.delete("/:id", deleteInventoryItemDetails);

export default router;
