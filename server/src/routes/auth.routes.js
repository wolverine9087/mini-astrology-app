import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { getCurrentUser, login, logout, register } from "../controllers/auth.controller.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", requireAuth, getCurrentUser);
router.post("/logout", logout);

export default router;
