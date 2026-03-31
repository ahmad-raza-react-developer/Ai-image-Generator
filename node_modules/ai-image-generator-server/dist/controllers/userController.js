"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateProfile = exports.getProfile = void 0;
const firebase_admin_1 = require("../config/firebase-admin");
const getProfile = async (req, res) => {
    res.status(200).json({ user: req.user });
};
exports.getProfile = getProfile;
const updateProfile = async (req, res) => {
    try {
        const uid = req.user.uid;
        const { displayName, photoURL } = req.body;
        await firebase_admin_1.adminDb.collection("users").doc(uid).update({
            displayName: displayName || req.user.displayName,
            photoURL: photoURL || req.user.photoURL,
            updatedAt: new Date()
        });
        res.status(200).json({ success: true });
    }
    catch (error) {
        res.status(500).json({ error: "Failed to update profile" });
    }
};
exports.updateProfile = updateProfile;
