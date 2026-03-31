import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { auth, googleProvider } from "@/lib/firebase";
import { createUserWithEmailAndPassword, signInWithPopup, updateProfile } from "firebase/auth";
import { toast } from "sonner";

export default function SignupPage() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { user } = useAuth();

    useEffect(() => {
        if (user) {
            navigate("/dashboard");
        }
    }, [user, navigate]);
    
    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            await updateProfile(userCredential.user, { displayName: name });
            toast.success("Account created successfully!");
        } catch (error: any) {
            toast.error(error.message);
        }
        setLoading(false);
    };

    const handleGoogle = async () => {
        try {
            await signInWithPopup(auth, googleProvider);
            toast.success("Google Login success!");
        } catch (error: any) {
             toast.error(error.message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-background">
            <Card className="w-full max-w-md shadow-2xl border-0 ring-1 ring-border/50 animate-in fade-in zoom-in duration-500 rounded-2xl overflow-hidden">
                <CardHeader className="text-center pb-6 bg-muted/30 border-b border-border/40">
                    <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground">Create Account</CardTitle>
                    <CardDescription className="text-muted-foreground mt-2">Sign up to start generating images</CardDescription>
                </CardHeader>
                <form onSubmit={handleSignup}>
                <CardContent className="space-y-5 pt-6">
                    <div className="space-y-2">
                        <Label htmlFor="name" className="font-semibold text-foreground/80">Full Name</Label>
                        <Input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} required className="h-11 rounded-lg focus-visible:ring-primary/50 transition-shadow" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email" className="font-semibold text-foreground/80">Email</Label>
                        <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="h-11 rounded-lg focus-visible:ring-primary/50 transition-shadow" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password" className="font-semibold text-foreground/80">Password</Label>
                        <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className="h-11 rounded-lg focus-visible:ring-primary/50 transition-shadow" />
                    </div>
                    <Button type="submit" className="w-full h-11 rounded-lg font-bold text-md shadow-md transition-all hover:shadow-lg active:scale-[0.98]" disabled={loading}>
                        {loading ? "Creating..." : "Sign Up"}
                    </Button>
                </CardContent>
                </form>
                <CardFooter className="flex flex-col space-y-5 pb-8">
                    <div className="relative w-full px-6">
                      <div className="absolute inset-0 flex items-center px-6"><span className="w-full border-t border-border/80" /></div>
                      <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-3 text-muted-foreground font-semibold tracking-wider">Or continue with</span></div>
                    </div>
                    <Button variant="outline" className="w-full h-11 rounded-lg bg-background hover:bg-muted/50 transition-colors border-border/80 shadow-sm flex items-center justify-center gap-3 font-semibold text-foreground" onClick={handleGoogle}>
                         <svg viewBox="0 0 24 24" className="w-5 h-5">
                             <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                             <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                             <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                             <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                         </svg>
                         Google
                    </Button>
                    <div className="text-center text-sm font-medium mt-2">
                        Already have an account? <Link to="/login" className="text-primary hover:text-primary/80 transition-colors hover:underline underline-offset-4 ml-1">Log in</Link>
                    </div>
                </CardFooter>
            </Card>
        </div>
    )
}
