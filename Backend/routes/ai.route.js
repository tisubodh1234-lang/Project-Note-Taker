import { Router } from "express";
import { summarizeNote } from "../controllers/ai.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();
router.use(requireAuth);
router.post("/summarize", summarizeNote);

export default router;
