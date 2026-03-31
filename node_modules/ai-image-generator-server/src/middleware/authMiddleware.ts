import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
import { verifyJWT } from "../utils/joseJWT";
import { adminDb } from "../config/firebase-admin";

export const requireAuth = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  const token = req.cookies?.session || req.headers.authorization?.split("Bearer ")[1];

  if (!token) {
    res.status(401).json({ error: "Unauthorized: No token provided" });
    return;
  }

  try {
    const payload = await verifyJWT(token);
    const uid = payload.uid as string;
    
    const userDoc = await adminDb.collection("users").doc(uid).get();
    if (!userDoc.exists) {
        res.status(401).json({ error: "Auth: User not found in database" });
        return;
    }
    const userData = userDoc.data();
    if (userData?.status === "banned" || userData?.status === "suspended") {
        res.status(403).json({ error: "Account suspended or banned" });
        return;
    }
    
    req.user = { uid, ...userData } as AuthRequest["user"];
    next();
  } catch (error) {
    res.status(401).json({ error: "Unauthorized: Invalid or expired session" });
    return;
  }
};
