import { Router } from "express";
import { requestUpgrade, approveUpgrade, rejectUpgrade } from "../controllers/subscriptionController";
import { requireAuth } from "../middleware/authMiddleware";
import { requireAdmin } from "../middleware/adminMiddleware";

const router = Router();

// User routes
router.post("/request", requireAuth as any, requestUpgrade as any);

// Admin routes
router.post("/:id/approve", requireAuth as any, requireAdmin as any, approveUpgrade as any);
router.post("/:id/reject", requireAuth as any, requireAdmin as any, rejectUpgrade as any);

export default router;
