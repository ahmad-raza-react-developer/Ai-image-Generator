import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";

// Note: Usage => requireTokens(amount), though for dynamic image cost we might need to check req.body
export const requireTokensGuard = (req: AuthRequest, res: Response, next: NextFunction): void => {
    let cost = 3; // Default flash cost
    if (req.body.model === 'gemini-1.5-pro') {
        cost = 10;
    }

    const tokensRemaining = req.user?.tokensRemaining || 0;

    if (tokensRemaining < cost) {
      res.status(403).json({ error: `Insufficient tokens. Model requires ${cost}, but you have ${tokensRemaining}.` });
      return;
    }

    req.tokenCost = cost;
    next();
};
