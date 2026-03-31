import { Router } from "express";
import { createSession, logout, getMe } from "../controllers/authController";
import { requireAuth } from "../middleware/authMiddleware";

const router = Router();

router.post("/session", createSession);
router.delete("/session", logout);
router.get("/me", requireAuth as any, getMe);

export default router;
