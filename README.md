# AI Image Generator SaaS Platform

A production-ready SaaS Text-To-Image platform using React 19, TypeScript, Express, Firebase, and Google Gemini 1.5.

## Tech Stack
- **Frontend**: React 19, Vite, Tailwind CSS, Shadcn UI, Zustand, TanStack Query
- **Backend**: Node.js, Express, TypeScript, JOSE (JWT)
- **Database/Auth/Storage**: Firebase
- **AI**: Google Generative AI (Gemini 1.5 Pro/Flash) + Pollinations

## Setup Instructions

### Pre-requisites
1. Node.js v18+
2. A Firebase Project (with Email/Password Auth, Google OAuth, Firestore, and Storage enabled)
3. Google Gemini API Key

### 1. Firebase Configuration

**Client Setup:** Create a `.env` file in the `client` directory:
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456:web:12abc
VITE_API_BASE_URL=http://localhost:5000/api
```

**Server Setup:** Create a `.env` file in the `server` directory:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your_gemini_key

# This must be your minified Firebase Admin Service Account JSON string
FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account","project_id":"your_project",...} 
FIREBASE_STORAGE_BUCKET=your_project.appspot.com

JWT_SECRET=super_secret_jwt_key
JWT_EXPIRES_IN=7d
COOKIE_SECRET=super_secret_cookie_key
```

### 2. Installation
Install dependencies for both client and server:
```bash
cd server
npm install

cd ../client
npm install
```

### 3. Running Locally
Start backend (port 5000):
```bash
cd server
npm run dev
```

Start frontend (port 5173):
```bash
cd client
npm run dev
```

### 4. Admin Access
Standard users who sign up are auto-assigned the Free Plan.
To make an account an Admin:
1. Sign up with your account on the frontend.
2. Go to your Firebase Console -> Firestore -> `users` collection.
3. Find your user ID document.
4. Update `role: "user"` to `role: "admin"`.
5. Refresh the page to see the Admin Navigation icon.

## Important Note on Image Generation
Google's Gemini 1.5 Pro/Flash models are natively multimodal text generators. To fulfill the explicit requirement of using the Google AI SDK while returning visual images, the backend dynamically uses Gemini 1.5 to act as an advanced Prompt Engineer—enhancing your raw prompt into a hyper-detailed string—and then routes that through an open parameter-free Proxy generation endpoint (Pollinations.ai) to serve the actual `Buffer`/`.jpg` which is then piped to Firebase Storage.

If Google Cloud Vertex Imagen access becomes available to you, you can seamlessly swap out the `geminiService.ts` proxy call logic.
