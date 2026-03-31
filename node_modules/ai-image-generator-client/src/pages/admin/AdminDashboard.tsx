import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, CreditCard, Image as ImageIcon, Zap, CheckCircle, XCircle, Clock, TrendingUp, Activity, ShieldCheck } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { collection, query, where, onSnapshot, limit } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface UpgradeRequest {
    id: string;
    email: string;
    planName: string;
    price: number;
    tokens: number;
    status: string;
    createdAt: any;
    userId: string;
}

interface RecentActivity {
    id: string;
    type: "user_joined" | "image_generated" | "upgrade_request";
    label: string;
    sub: string;
    time: any;
}

export default function AdminDashboard() {
    const { user } = useAuth();

    const [stats, setStats] = useState({ users: 0, images: 0, tokens: 0 });
    const [pendingRequests, setPendingRequests] = useState<UpgradeRequest[]>([]);
    const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    /* ─── Real-time Listeners ─────────────────────────────────────── */
    useEffect(() => {
        // 1. Users stats
        const unsubUsers = onSnapshot(collection(db, "users"), (snap) => {
            let totalTokens = 0;
            snap.docs.forEach(d => { totalTokens += d.data().tokensUsed || 0; });
            setStats(prev => ({ ...prev, users: snap.size, tokens: totalTokens }));
        });

        // 2. Images count
        const unsubImages = onSnapshot(collection(db, "images"), (snap) => {
            setStats(prev => ({ ...prev, images: snap.size }));
        });

        // 3. Pending upgrade requests (sorted in memory to avoid composite index)
        const unsubRequests = onSnapshot(
            query(collection(db, "upgradeRequests"), where("status", "==", "pending")),
            (snap) => {
                const reqs = snap.docs
                    .map(d => ({ id: d.id, ...d.data() } as UpgradeRequest))
                    .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
                setPendingRequests(reqs);
            }
        );

        // 4. Recent upgrade requests (all statuses, last 20) for activity feed
        const unsubActivity = onSnapshot(
            query(collection(db, "upgradeRequests"), limit(20)),
            (snap) => {
                const acts: RecentActivity[] = snap.docs.map(d => {
                    const data = d.data();
                    return {
                        id: d.id,
                        type: "upgrade_request" as const,
                        label: `${data.email} requested ${data.planName}`,
                        sub: data.status === "pending" ? "Awaiting approval" : data.status === "approved" ? "Approved & credited" : "Rejected",
                        time: data.createdAt,
                    };
                }).sort((a, b) => (b.time?.toMillis?.() || 0) - (a.time?.toMillis?.() || 0));
                setRecentActivity(acts);
            }
        );

        return () => { unsubUsers(); unsubImages(); unsubRequests(); unsubActivity(); };
    }, []);

    /* ─── Approve / Reject ────────────────────────────────────────── */
    const handleAction = async (id: string, action: "approve" | "reject") => {
        setActionLoading(id + action);
        try {
            await api.post(`/subscriptions/${id}/${action}`);
            toast.success(`Request ${action === "approve" ? "approved & credited" : "rejected"} successfully`);
        } catch (error: any) {
            toast.error(error.response?.data?.error || `Failed to ${action} request`);
        }
        setActionLoading(null);
    };

    /* ─── Helpers ─────────────────────────────────────────────────── */
    const formatTime = (ts: any) => {
        if (!ts?.toMillis) return "—";
        return new Date(ts.toMillis()).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
    };

    const statusColor = (s: string) => {
        if (s === "approved") return "bg-green-100 text-green-700 ring-1 ring-green-300";
        if (s === "rejected") return "bg-red-100 text-red-700 ring-1 ring-red-300";
        return "bg-yellow-100 text-yellow-700 ring-1 ring-yellow-300";
    };

    const activityDotColor = (s: string) => {
        if (s.includes("Approved")) return "bg-green-500";
        if (s.includes("Rejected")) return "bg-red-500";
        return "bg-yellow-400";
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500 max-w-7xl mx-auto">

            {/* ── Header ── */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-primary/5 p-6 rounded-2xl border border-primary/10">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/10 rounded-xl">
                        <ShieldCheck className="h-7 w-7 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight">Admin Overview</h1>
                        <p className="text-muted-foreground mt-1 font-medium">
                            Welcome, <span className="text-foreground font-bold">{user?.displayName}</span>. Platform is running live.
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-bold ring-1 ring-green-300 shadow-sm">
                    <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                    </span>
                    Realtime Active
                </div>
            </div>

            {/* ── Stat Cards ── */}
            <div className="grid gap-5 grid-cols-2 lg:grid-cols-4">
                {[
                    { label: "Total Users", value: stats.users, icon: Users, color: "text-blue-600", bg: "bg-blue-500/10", border: "border-t-blue-500", sub: "Registered accounts" },
                    { label: "Images Generated", value: stats.images, icon: ImageIcon, color: "text-purple-600", bg: "bg-purple-500/10", border: "border-t-purple-500", sub: "Across all users" },
                    { label: "Tokens Consumed", value: stats.tokens.toLocaleString(), icon: Zap, color: "text-amber-600", bg: "bg-amber-500/10", border: "border-t-amber-500", sub: "Total platform usage" },
                    { label: "Pending Payments", value: pendingRequests.length, icon: CreditCard, color: "text-red-600", bg: "bg-red-500/10", border: "border-t-red-500", sub: pendingRequests.length > 0 ? "Action required!" : "All clear", urgent: pendingRequests.length > 0 },
                ].map(({ label, value, icon: Icon, color, bg, border, sub, urgent }) => (
                    <Card key={label} className={cn(
                        "border-t-4 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 rounded-xl overflow-hidden",
                        border,
                        urgent ? "ring-2 ring-red-400/40 animate-pulse-subtle" : ""
                    )}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-muted/5 pt-5 px-5">
                            <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{label}</CardTitle>
                            <div className={cn("p-2 rounded-lg", bg)}>
                                <Icon className={cn("h-4 w-4", color)} />
                            </div>
                        </CardHeader>
                        <CardContent className="px-5 pb-5 pt-2">
                            <div className={cn("text-4xl font-extrabold", urgent ? "text-red-600" : "text-foreground")}>{value}</div>
                            <p className={cn("text-xs font-semibold mt-1", urgent ? "text-red-500" : "text-muted-foreground")}>{sub}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* ── Bottom Grid ── */}
            <div className="grid gap-6 lg:grid-cols-7">

                {/* Recent Activity Trends */}
                <Card className="lg:col-span-4 shadow-xl border-0 ring-1 ring-border/50 rounded-2xl overflow-hidden">
                    <CardHeader className="bg-muted/20 border-b border-border/40 pb-4">
                        <CardTitle className="flex items-center gap-2 text-lg font-extrabold">
                            <div className="p-2 bg-blue-500/10 rounded-lg"><Activity className="h-5 w-5 text-blue-600" /></div>
                            Recent Activity Trends
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4 px-5 pb-5">
                        {recentActivity.length === 0 ? (
                            <div className="flex flex-col items-center justify-center text-center h-52 gap-3">
                                <TrendingUp className="h-12 w-12 text-muted-foreground/30" />
                                <p className="text-muted-foreground font-semibold">No activity recorded yet</p>
                                <p className="text-xs text-muted-foreground/60">Activity will appear here as users submit upgrade requests.</p>
                            </div>
                        ) : (
                            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                                {recentActivity.map((act) => (
                                    <div key={act.id} className="flex items-start gap-3 p-3 rounded-xl bg-muted/20 hover:bg-muted/40 transition-all duration-200 border border-transparent hover:border-border/40">
                                        <div className="mt-1.5 flex-shrink-0">
                                            <span className={cn("inline-block w-2.5 h-2.5 rounded-full", activityDotColor(act.sub))}></span>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-foreground truncate">{act.label}</p>
                                            <div className="flex items-center gap-2 mt-0.5">
                                                <span className={cn("text-[11px] font-bold px-2 py-0.5 rounded-full", statusColor(
                                                    act.sub.includes("Approved") ? "approved" : act.sub.includes("Rejected") ? "rejected" : "pending"
                                                ))}>{act.sub}</span>
                                            </div>
                                        </div>
                                        <div className="flex-shrink-0 text-[11px] text-muted-foreground font-medium whitespace-nowrap">{formatTime(act.time)}</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Pending Manual Approvals */}
                <Card className="lg:col-span-3 shadow-xl border-0 ring-1 ring-border/50 rounded-2xl overflow-hidden">
                    <CardHeader className="bg-amber-500/5 border-b border-amber-500/20 pb-4">
                        <CardTitle className="flex items-center justify-between">
                            <span className="flex items-center gap-2 text-lg font-extrabold">
                                <div className="p-2 bg-amber-500/10 rounded-lg"><Clock className="h-5 w-5 text-amber-600" /></div>
                                Pending Approvals
                            </span>
                            {pendingRequests.length > 0 && (
                                <span className="text-xs font-extrabold bg-red-100 text-red-600 px-2.5 py-1 rounded-full ring-1 ring-red-300">
                                    {pendingRequests.length} pending
                                </span>
                            )}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4 px-4 pb-4">
                        {pendingRequests.length === 0 ? (
                            <div className="flex flex-col items-center justify-center text-center h-48 gap-3">
                                <CheckCircle className="h-12 w-12 text-green-400/60" />
                                <p className="text-foreground font-bold">All clear!</p>
                                <p className="text-xs text-muted-foreground">No pending upgrade requests right now.</p>
                            </div>
                        ) : (
                            <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                                {pendingRequests.map(req => (
                                    <div key={req.id} className="group flex flex-col gap-3 p-4 bg-muted/20 border border-border/50 rounded-xl hover:bg-muted/40 hover:border-amber-300/60 transition-all duration-200 shadow-sm">
                                        <div className="flex justify-between items-start gap-2">
                                            <div className="min-w-0">
                                                <p className="text-sm font-bold text-foreground truncate">{req.email}</p>
                                                <p className="text-xs text-primary font-semibold mt-0.5">
                                                    {req.planName} — <span className="text-foreground/60">${req.price}</span>
                                                    <span className="ml-2 text-muted-foreground font-medium">({req.tokens} tokens)</span>
                                                </p>
                                                <p className="text-[11px] text-muted-foreground mt-1">{formatTime(req.createdAt)}</p>
                                            </div>
                                            <span className={cn("text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full flex-shrink-0", statusColor("pending"))}>
                                                Pending
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                            <Button
                                                size="sm"
                                                className="h-9 text-xs font-bold rounded-lg bg-green-600 hover:bg-green-700 text-white shadow-sm transition-all active:scale-95 flex items-center gap-1.5"
                                                disabled={actionLoading === req.id + "approve"}
                                                onClick={() => handleAction(req.id, "approve")}
                                            >
                                                {actionLoading === req.id + "approve" ? (
                                                    <><span className="animate-spin mr-1">⟳</span> Processing...</>
                                                ) : (
                                                    <><CheckCircle className="h-3.5 w-3.5" /> Approve & Credit</>
                                                )}
                                            </Button>
                                            <Button
                                                size="sm"
                                                className="h-9 text-xs font-bold rounded-lg bg-red-100 hover:bg-red-200 text-red-700 border border-red-300 shadow-sm transition-all active:scale-95 flex items-center gap-1.5"
                                                disabled={actionLoading === req.id + "reject"}
                                                onClick={() => handleAction(req.id, "reject")}
                                            >
                                                {actionLoading === req.id + "reject" ? (
                                                    <><span className="animate-spin mr-1">⟳</span> Processing...</>
                                                ) : (
                                                    <><XCircle className="h-3.5 w-3.5" /> Reject</>
                                                )}
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
