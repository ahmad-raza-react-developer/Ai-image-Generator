export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: "user" | "admin";
  planId: string;
  planName: string;
  tokensTotal: number;
  tokensUsed: number;
  tokensRemaining: number;
  status: "active" | "suspended" | "banned";
  subscriptionStatus: "active" | "expired" | "cancelled" | "trial";
  subscriptionStartDate: any;
  subscriptionEndDate: any;
  createdAt: any;
  updatedAt: any;
  lastLoginAt: any;
  totalImagesGenerated: number;
  provider: "email" | "google";
}
