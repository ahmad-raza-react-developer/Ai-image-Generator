"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireTokensGuard = void 0;
// Note: Usage => requireTokens(amount), though for dynamic image cost we might need to check req.body
const requireTokensGuard = (req, res, next) => {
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
exports.requireTokensGuard = requireTokensGuard;
