import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../lib/firebase";
import { api } from "../lib/api";
import { User } from "../types/user.types";

interface AuthContextType {
    user: User | null;
    firebaseUser: FirebaseUser | null;
    loading: boolean;
    logoutUser: () => Promise<void>;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    firebaseUser: null,
    loading: true,
    logoutUser: async () => {},
    refreshUser: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
    const [loading, setLoading] = useState(true);

    const refreshUser = async () => {
        try {
            const res = await api.get("/auth/me");
            // Only update if not overridden by snapshot
            // Since snapshot is fast, we will keep setUser here as fallback
            setUser(res.data.user);
        } catch (error) {
            console.error("Failed to fetch user profile", error);
            setUser(null);
        }
    };

    useEffect(() => {
        let unsubscribeSnapshot: () => void;

        const unsubscribeAuth = onAuthStateChanged(auth, async (fbUser) => {
            setLoading(true);
            setFirebaseUser(fbUser);
            if (fbUser) {
                try {
                    const token = await fbUser.getIdToken();
                    await api.post("/auth/session", { idToken: token });

                    // Ensure initial user state is fetched via backend immediately to prevent redirect blocking
                    await refreshUser();

                    // Attach realtime listener for live updates (e.g. token balance changes)
                    unsubscribeSnapshot = onSnapshot(doc(db, "users", fbUser.uid), (docSnap) => {
                        if (docSnap.exists()) {
                            setUser(docSnap.data() as User);
                        }
                    }, (error) => {
                        console.warn("Realtime listener failed, using fallback.", error);
                    });

                } catch (error) {
                    console.error("Session creation failed", error);
                }
            } else {
                setUser(null);
                if (unsubscribeSnapshot) unsubscribeSnapshot();
                try {
                    await api.delete("/auth/session");
                } catch (e) {}
            }
            setLoading(false);
        });

        return () => {
            unsubscribeAuth();
            if (unsubscribeSnapshot) unsubscribeSnapshot();
        };
    }, []);

    const logoutUser = async () => {
        await auth.signOut();
    };

    return (
        <AuthContext.Provider value={{ user, firebaseUser, loading, logoutUser, refreshUser }}>
            {!loading ? children : <div className="min-h-screen flex items-center justify-center">Loading...</div>}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
