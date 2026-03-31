import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Layers, Image as ImageIcon, CreditCard, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function UserDashboard() {
    const { user } = useAuth();
    
    // Calculate token percentage safely
    const tokensTotal = user?.tokensTotal || 10;
    const tokensRemaining = user?.tokensRemaining || 0;
    const tokensUsed = tokensTotal - tokensRemaining;
    const tokenPercentage = Math.min(100, Math.max(0, (tokensUsed / tokensTotal) * 100));

    return (
        <div className="space-y-8 animate-in fade-in duration-500 max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-primary/5 p-6 rounded-2xl border border-primary/10">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight">Dashboard Overview</h1>
                    <p className="text-muted-foreground mt-2 font-medium">
                        Welcome back, <span className="text-foreground">{user?.displayName || user?.email}</span>! Here's an overview of your account.
                    </p>
                </div>
                <Link to="/dashboard/generate">
                    <Button size="lg" className="shadow-lg hover:shadow-primary/25 hover:-translate-y-0.5 transition-all font-bold gap-2 rounded-xl">
                        <Sparkles className="w-4 h-4" />
                        Generate New Image
                    </Button>
                </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                <Card className="border-t-4 border-t-primary shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 rounded-xl overflow-hidden">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-muted/10">
                        <CardTitle className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Tokens Remaining</CardTitle>
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <Layers className="h-5 w-5 text-primary" />
                        </div>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <div className="flex items-end gap-2 mb-2">
                            <span className="text-4xl font-extrabold text-foreground">{tokensRemaining}</span>
                            <span className="text-sm text-muted-foreground font-medium mb-1">/ {tokensTotal}</span>
                        </div>
                        <div className="w-full bg-muted/50 rounded-full h-2.5 mt-4 overflow-hidden">
                            <div className="bg-primary h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${100 - tokenPercentage}%` }}></div>
                        </div>
                        <p className="text-xs text-muted-foreground font-medium mt-3 text-right">{100 - Math.round(tokenPercentage)}% available</p>
                    </CardContent>
                </Card>
                
                <Card className="border-t-4 border-t-blue-500 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 rounded-xl overflow-hidden">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-muted/10">
                        <CardTitle className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Images Generated</CardTitle>
                        <div className="p-2 bg-blue-500/10 rounded-lg">
                            <ImageIcon className="h-5 w-5 text-blue-600" />
                        </div>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <div className="text-4xl font-extrabold text-foreground">{user?.totalImagesGenerated || 0}</div>
                        <p className="text-sm text-muted-foreground font-medium mt-2">Lifetime creations</p>
                    </CardContent>
                </Card>
                
                <Card className="border-t-4 border-t-purple-500 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 rounded-xl overflow-hidden">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-muted/10">
                        <CardTitle className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Current Plan</CardTitle>
                        <div className="p-2 bg-purple-500/10 rounded-lg">
                            <CreditCard className="h-5 w-5 text-purple-600" />
                        </div>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <div className="text-3xl font-extrabold capitalize text-foreground truncate">{user?.planName || "Free"}</div>
                        <div className="flex items-center gap-2 mt-3">
                            <span className="relative flex h-3 w-3">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                            </span>
                            <span className="text-sm font-semibold capitalize text-green-600">{user?.subscriptionStatus || "Active"}</span>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
