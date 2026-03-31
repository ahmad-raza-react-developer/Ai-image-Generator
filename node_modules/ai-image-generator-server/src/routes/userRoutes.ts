import { Router } from "express";
import { getProfile, updateProfile } from "../controllers/userController";
import { requireAuth } from "../middleware/authMiddleware";

const router = Router();

router.get("/profile", requireAuth as any, getProfile as any);
router.patch("/profile", requireAuth as any, updateProfile as any);

export default router;
