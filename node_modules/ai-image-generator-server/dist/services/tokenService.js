"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deductTokens = deductTokens;
const firebase_admin_1 = require("../config/firebase-admin");
async function deductTokens(uid, cost, reason, relatedImageId) {
    const db = firebase_admin_1.adminDb;
    const userRef = db.collection("users").doc(uid);
    await db.runTransaction(async (transaction) => {
        const userDoc = await transaction.get(userRef);
        if (!userDoc.exists)
            throw new Error("User not found");
        const data = userDoc.data();
        const tokensRemaining = data.tokensRemaining || 0;
        const tokensUsed = data.tokensUsed || 0;
        if (tokensRemaining < cost) {
            throw new Error(`Insufficient tokens: ${tokensRemaining}`);
        }
        const newRemaining = tokensRemaining - cost;
        const newUsed = tokensUsed + cost;
        transaction.update(userRef, {
            tokensRemaining: newRemaining,
            tokensUsed: newUsed,
            updatedAt: new Date()
        });
        const logRef = db.collection("tokenLogs").doc();
        transaction.set(logRef, {
            id: logRef.id,
            userId: uid,
            action: "deduct",
            tokensChanged: -cost,
            tokensAfter: newRemaining,
            reason,
            relatedImageId: relatedImageId || null,
            createdAt: new Date()
        });
    });
}
