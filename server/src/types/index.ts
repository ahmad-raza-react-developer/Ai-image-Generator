import { Request } from "express";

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
  subscriptionStartDate: any; // Timestamp
  subscriptionEndDate: any; // Timestamp
  createdAt: any; // Timestamp
  updatedAt: any; // Timestamp
  lastLoginAt: any; // Timestamp
  totalImagesGenerated: number;
  provider: "email" | "google";
}

export interface AuthRequest extends Request {
  user?: Partial<User>;
  tokenCost?: number;
}
