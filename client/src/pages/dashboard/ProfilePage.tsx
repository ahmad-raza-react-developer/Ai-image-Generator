import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, User, Mail, Shield, Sparkles, Key, Hash } from "lucide-react";

export default function ProfilePage() {
    const { user, refreshUser } = useAuth();
    const [displayName, setDisplayName] = useState(user?.displayName || "");
    const [isUpdating, setIsUpdating] = useState(false);

    useEffect(() => {
        if (user?.displayName) {
            setDisplayName(user.displayName);
        }
    }, [user?.displayName]);

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsUpdating(true);
        try {
            await api.patch("/users/profile", { displayName });
            toast.success("Profile updated successfully!");
            await refreshUser();
        } catch (error: any) {
            toast.error(error.response?.data?.error || "Failed to update profile");
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500 max-w-5xl mx-auto">
            <div className="flex items-center gap-4 bg-primary/5 p-6 rounded-2xl border border-primary/10">
                <div className="p-4 bg-primary/10 rounded-full">
                    <User className="h-8 w-8 text-primary" />
                </div>
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight">Profile Settings</h1>
                    <p className="text-muted-foreground mt-1 font-medium">
                        Manage your account settings and preferences.
                    </p>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                {/* Account Details Card */}
                <Card className="shadow-xl border-0 ring-1 ring-border/50 rounded-2xl overflow-hidden bg-card/95">
                    <CardHeader className="bg-muted/30 border-b border-border/40 pb-5">
                        <CardTitle className="text-xl font-bold flex items-center gap-2">
                            <Shield className="w-5 h-5 text-primary" />
                            Account Information
                        </CardTitle>
                        <CardDescription className="opacity-80">Read-only details associated with your account.</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6 space-y-6">
                        <div className="space-y-1.5 bg-muted/20 p-4 rounded-xl shadow-inner border border-transparent hover:border-border/50 transition-colors">
                            <Label className="text-muted-foreground text-xs font-bold uppercase tracking-wider flex items-center gap-2"><Mail className="w-3.5 h-3.5" /> Email Address</Label>
                            <p className="font-semibold text-[15px] text-foreground">{user?.email}</p>
                        </div>
                        
                        <div className="space-y-1.5 bg-muted/20 p-4 rounded-xl shadow-inner border border-transparent hover:border-border/50 transition-colors overflow-hidden">
                            <Label className="text-muted-foreground text-xs font-bold uppercase tracking-wider flex items-center gap-2"><Hash className="w-3.5 h-3.5" /> Account ID</Label>
                            <p className="font-mono text-xs break-all bg-background/80 px-2 py-1.5 rounded-lg border border-border/50 mt-1">{user?.uid}</p>
                        </div>

                        <div className="space-y-1.5 bg-muted/20 p-4 rounded-xl shadow-inner border border-transparent hover:border-border/50 transition-colors">
                            <Label className="text-muted-foreground text-xs font-bold uppercase tracking-wider flex items-center gap-2"><Key className="w-3.5 h-3.5" /> Role Level</Label>
                            <div className="flex items-center gap-2 mt-1">
                                <span className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wide ${user?.role === 'admin' ? 'bg-destructive/15 text-destructive-foreground ring-1 ring-destructive/30' : 'bg-primary/15 text-primary ring-1 ring-primary/30'}`}>
                                    {user?.role || "standard user"}
                                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Edit Profile Form */}
                <Card className="shadow-xl border-0 ring-1 ring-border/50 rounded-2xl overflow-hidden bg-card/95">
                    <CardHeader className="bg-primary/5 border-b border-primary/10 pb-5">
                        <CardTitle className="text-xl font-bold flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-primary" />
                            Personalize Experience
                        </CardTitle>
                        <CardDescription className="opacity-80">Update your public facing name.</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6 flex flex-col h-[calc(100%-80px)]">
                        <form onSubmit={handleUpdateProfile} className="space-y-6 flex-1 flex flex-col">
                            <div className="space-y-2">
                                <Label htmlFor="displayName" className="font-bold text-foreground/80">Display Name</Label>
                                <Input 
                                    id="displayName"
                                    placeholder="Enter your name..."
                                    value={displayName}
                                    onChange={(e) => setDisplayName(e.target.value)}
                                    className="h-12 rounded-xl bg-muted/20 shadow-inner focus-visible:ring-primary/50 transition-all border-input text-[15px]"
                                />
                                <p className="text-xs text-muted-foreground font-medium mt-2 leading-relaxed">This name will be displayed gracefully across your dashboard and platform communications.</p>
                            </div>

                            <div className="mt-auto pt-8">
                                <Button 
                                    type="submit" 
                                    disabled={isUpdating}
                                    className="w-full h-12 rounded-xl font-extrabold shadow-lg hover:-translate-y-0.5 transition-all bg-primary hover:bg-primary/90 text-primary-foreground active:scale-[0.98]"
                                >
                                    {isUpdating ? (
                                        <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Saving Changes...</>
                                    ) : "Update Profile"}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
