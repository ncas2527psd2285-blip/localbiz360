import { Router } from "express";
import { login, registerBusiness } from "../controllers/authController";

const router = Router();

router.post("/login", login);
router.post("/register-business", registerBusiness);

export default router;
