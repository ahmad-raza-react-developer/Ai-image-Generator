"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadImageBuffer = uploadImageBuffer;
exports.deleteImageFile = deleteImageFile;
const firebase_admin_1 = require("../config/firebase-admin");
const uuid_1 = require("uuid");
async function uploadImageBuffer(uid, buffer, resolution) {
    const bucket = firebase_admin_1.adminStorage.bucket();
    const fileName = `generated/${uid}/${(0, uuid_1.v4)()}.jpg`;
    const file = bucket.file(fileName);
    await file.save(buffer, {
        metadata: {
            contentType: "image/jpeg",
            metadata: {
                userId: uid,
                resolution
            }
        }
    });
    await file.makePublic();
    const url = file.publicUrl();
    return { url, storagePath: fileName };
}
async function deleteImageFile(storagePath) {
    const bucket = firebase_admin_1.adminStorage.bucket();
    try {
        await bucket.file(storagePath).delete();
    }
    catch (e) {
        console.warn(`Failed to delete storage file ${storagePath}`, e);
    }
}
