import * as admin from "firebase-admin";
import { env } from "./env";

let serviceAccountStr = env.FIREBASE_SERVICE_ACCOUNT_JSON;
if (serviceAccountStr && serviceAccountStr.startsWith("'") && serviceAccountStr.endsWith("'")) {
    serviceAccountStr = serviceAccountStr.slice(1, -1);
}

if (!admin.apps.length) {
  if (serviceAccountStr) {
    try {
        const serviceAccount = JSON.parse(serviceAccountStr);
        if (serviceAccount.private_key) {
            serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, '\n');
        }
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
            storageBucket: env.FIREBASE_STORAGE_BUCKET,
        });
        console.log("🚀 Firebase Admin initialized successfully via JSON.");
    } catch (error) {
        console.error("❌ Failed to parse FIREBASE_SERVICE_ACCOUNT_JSON", error);
        admin.initializeApp({ projectId: "demo-project" });
    }
  } else {
    console.warn("FIREBASE_SERVICE_ACCOUNT_JSON is missing. Using dummy init for local dev.");
    admin.initializeApp({ projectId: "demo-project" });
  }
}

export const adminDb = admin.firestore();
export const adminAuth = admin.auth();
export const adminStorage = admin.storage();
