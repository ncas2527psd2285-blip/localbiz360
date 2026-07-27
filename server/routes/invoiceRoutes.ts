import { Router } from "express";
import { getTenant } from "../middleware/getTenant";
import {
  listInvoices,
  createInvoice,
  checkoutPOS,
  returnInvoice,
} from "../controllers/invoiceController";

const router = Router();

router.use(getTenant);

// Standard invoices
router.get("/invoices", listInvoices);
router.post("/invoices", createInvoice);

// POS Register Checkouts
router.post("/pos/checkout", checkoutPOS);

// POS Returns
router.post("/pos/returns/:invoiceNumber", returnInvoice);

export default router;
