import { Router } from "express";
import { generateImage, getMyImages } from "../controllers/imageController";
import { requireAuth } from "../middleware/authMiddleware";
import { requireTokensGuard } from "../middleware/tokenMiddleware";

const router = Router();

router.post("/generate", requireAuth as any, requireTokensGuard, generateImage as any);
router.get("/my", requireAuth as any, getMyImages as any);

export default router;
