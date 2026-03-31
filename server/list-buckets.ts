import * as admin from 'firebase-admin';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '.env') });

const serviceAccountStr = process.env.FIREBASE_SERVICE_ACCOUNT_JSON as string;
let serviceAccount = JSON.parse(serviceAccountStr);
if (serviceAccount.private_key) {
  serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, '\n');
}

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

async function checkBuckets() {
  const bucketsToCheck = [
    "ai-image-generator-00001.firebasestorage.app",
    "ai-image-generator-00001.appspot.com"
  ];
  
  for (const b of bucketsToCheck) {
      try {
          const exists = await admin.storage().bucket(b).exists();
          console.log(`Bucket ${b} exists: ${exists[0]}`);
      } catch (e: any) {
          console.log(`Error checking bucket ${b}:`, e.message);
      }
  }
}

checkBuckets();
