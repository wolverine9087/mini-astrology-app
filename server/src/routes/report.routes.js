import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  generateReport,
  getReport,
  listReports
} from "../controllers/report.controller.js";

const router = Router();

router.use(requireAuth);
router.post("/generate", generateReport);
router.get("/", listReports);
router.get("/:id", getReport);

export default router;
