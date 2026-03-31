import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Check } from "lucide-react";
import { api } from "@/lib/api";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function SubscriptionPage() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [pendingRequests, setPendingRequests] = useState<string[]>([]);

    useEffect(() => {
        if (!user?.uid) return;
        
        const q = query(
            collection(db, "upgradeRequests"), 
            where("userId", "==", user.uid),
            where("status", "==", "pending")
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const pendingPlanIds = snapshot.docs.map(doc => doc.data().planId);
            setPendingRequests(pendingPlanIds);
        });

        return () => unsubscribe();
    }, [user?.uid]);

    const plans = [
        { id: "free", name: "Free", price: 0, tokens: 10, features: ["Standard resolution", "Community support"] },
        { id: "pro", name: "Pro", price: 15, tokens: 500, features: ["High resolution", "Priority queue", "Commercial rights"] },
        { id: "enterprise", name: "Enterprise", price: 49, tokens: 2000, features: ["Highest resolution", "Dedicated support", "API Access"] },
    ];

    const handleUpgrade = async (planId: string, planName: string, price: number, tokens: number) => {
        setLoading(true);
        try {
            await api.post("/subscriptions/request", { planId, planName, price, tokens });
            toast.success(`Upgrade to ${planName} requested! Admin has been notified.`);
        } catch (error: any) {
            toast.error(error.response?.data?.error || "Failed to submit upgrade request");
        }
        setLoading(false);
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500 max-w-5xl mx-auto">
            <div className="text-center space-y-2">
                <h1 className="text-4xl font-extrabold tracking-tight">Upgrade Your Plan</h1>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                    Choose the perfect token package for your AI image generation needs.
                </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 pt-8">
                {plans.map(plan => {
                    const isCurrentPlan = user?.planId === plan.id;
                    const isPending = pendingRequests.includes(plan.id);

                    return (
                        <Card key={plan.id} className={`flex flex-col relative overflow-hidden transition-all duration-300 hover:shadow-xl ${isCurrentPlan ? 'border-primary ring-2 ring-primary' : ''}`}>
                            {isCurrentPlan && (
                                <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-bl-lg">
                                    Current Plan
                                </div>
                            )}
                            <CardHeader className="text-center pb-8 border-b bg-muted/10">
                                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                                <CardDescription className="mt-2 text-primary font-medium">{plan.tokens} Tokens</CardDescription>
                                <div className="mt-4 flex items-baseline justify-center gap-1">
                                    <span className="text-5xl font-extrabold">${plan.price}</span>
                                    <span className="text-muted-foreground font-medium">/mo</span>
                                </div>
                            </CardHeader>
                            <CardContent className="flex-1 pt-6">
                                <ul className="space-y-4">
                                    {plan.features.map(f => (
                                        <li key={f} className="flex items-center gap-3 text-sm text-foreground/80">
                                            <div className="bg-primary/10 p-1 rounded-full"><Check className="h-4 w-4 text-primary" /></div>
                                            {f}
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                            <CardFooter>
                                <Button 
                                    className="w-full" 
                                    size="lg"
                                    variant={isCurrentPlan ? "secondary" : (isPending ? "outline" : "default")}
                                    disabled={isCurrentPlan || isPending || loading}
                                    onClick={() => handleUpgrade(plan.id, plan.name, plan.price, plan.tokens)}
                                >
                                    {isCurrentPlan ? "Active" : (isPending ? "Request Pending..." : `Upgrade to ${plan.name}`)}
                                </Button>
                            </CardFooter>
                        </Card>
                    );
                })}
            </div>
            
            <div className="mt-12 p-8 bg-muted/20 border-border/50 rounded-xl border-dashed border-2 text-center">
                <h3 className="text-xl font-semibold mb-3">Manual Payment Gateway</h3>
                <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                    As this platform is currently in beta, all payments are processed manually. Clicking "Upgrade" will log a payment request, and our administrative team will reach out with payment instructions. Once verified, your tokens will be credited instantly.
                </p>
            </div>
        </div>
    );
}
