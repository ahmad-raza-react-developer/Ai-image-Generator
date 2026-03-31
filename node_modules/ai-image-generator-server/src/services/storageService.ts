import { adminStorage } from "../config/firebase-admin";
import { v4 as uuidv4 } from "uuid";

export async function uploadImageBuffer(uid: string, buffer: Buffer, resolution: string): Promise<{ url: string; storagePath: string }> {
    const bucket = adminStorage.bucket();
    const fileName = `generated/${uid}/${uuidv4()}.jpg`;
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

export async function deleteImageFile(storagePath: string): Promise<void> {
    const bucket = adminStorage.bucket();
    try {
        await bucket.file(storagePath).delete();
    } catch (e) {
        console.warn(`Failed to delete storage file ${storagePath}`, e);
    }
}
