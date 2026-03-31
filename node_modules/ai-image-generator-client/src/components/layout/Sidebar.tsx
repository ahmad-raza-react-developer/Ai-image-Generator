import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useStore } from "@/store/useStore";
import { cn } from "@/lib/utils";
import { LayoutDashboard, ImagePlus, CreditCard, User, Settings, LogOut, Menu, Sparkles } from "lucide-react";

export function Sidebar() {
    const { user, logoutUser } = useAuth();
    const { sidebarOpen, setSidebarOpen } = useStore();
    const location = useLocation();

    const links = [
        { path: "/dashboard", icon: <LayoutDashboard size={20} />, label: "Dashboard" },
        { path: "/dashboard/generate", icon: <ImagePlus size={20} />, label: "Generate Image" },
        { path: "/dashboard/subscription", icon: <CreditCard size={20} />, label: "Subscription" },
        { path: "/dashboard/profile", icon: <User size={20} />, label: "Profile" },
    ];

    if (user?.role === "admin") {
        links.push({ path: "/admin", icon: <Settings size={20} />, label: "Admin Panel" });
    }

    return (
        <>
            <div className="md:hidden p-4 flex items-center justify-between border-b bg-card text-card-foreground shadow-sm">
                 <div className="font-extrabold text-xl bg-gradient-to-r from-[#5409DA] to-[#4E71FF] bg-clip-text text-transparent flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary" />
                    AI Gen
                 </div>
                 <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-foreground hover:bg-muted p-2 rounded-md transition-colors"><Menu size={24} /></button>
            </div>

            <aside className={cn(
                "fixed inset-y-0 left-0 z-50 w-64 bg-card text-card-foreground border-r transition-transform transform md:translate-x-0 flex flex-col shadow-lg md:shadow-none",
                sidebarOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                <div className="p-6 pb-2 border-b border-border/50">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-primary/10 rounded-xl">
                            <Sparkles className="w-6 h-6 text-primary" />
                        </div>
                        <h2 className="text-2xl font-black bg-gradient-to-br from-[#5409DA] to-[#4E71FF] bg-clip-text text-transparent tracking-tight">AI Gen</h2>
                    </div>
                </div>
                
                <nav className="flex-1 space-y-1.5 px-3 py-6 overflow-y-auto">
                    {links.map((link) => {
                        const isActive = location.pathname === link.path || (link.path !== "/dashboard" && location.pathname.startsWith(link.path));
                        return (
                            <Link 
                                key={link.path}
                                to={link.path}
                                onClick={() => setSidebarOpen(false)}
                                className={cn(
                                    "flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold transition-all duration-200 group",
                                    isActive
                                    ? "bg-primary text-primary-foreground shadow-md"
                                    : "text-muted-foreground hover:bg-primary/10 hover:text-primary"
                                )}
                            >
                                <span className={cn("transition-transform duration-200", isActive ? "scale-110" : "group-hover:scale-110")}>
                                    {link.icon}
                                </span>
                                {link.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-5 border-t border-border mt-auto bg-muted/10">
                    <div className="mb-4 bg-background p-3 rounded-xl border border-border/50 shadow-sm flex flex-col gap-1">
                        <p className="text-sm font-bold truncate text-foreground">{user?.displayName || "User"}</p>
                        <div className="flex items-center justify-between mt-1">
                            <span className="text-xs font-semibold text-muted-foreground">Tokens</span>
                            <span className="text-xs font-bold bg-primary/20 text-primary px-2 py-0.5 rounded-full">{user?.tokensRemaining}</span>
                        </div>
                    </div>
                    <button 
                        onClick={() => { logoutUser(); setSidebarOpen(false); }}
                        className="flex w-full items-center justify-center gap-2 px-3 py-2.5 text-sm font-bold text-destructive hover:bg-destructive shadow-sm hover:text-destructive-foreground border border-destructive/20 rounded-xl transition-all"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>
            </aside>
            
            {sidebarOpen && (
                <div 
                    className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm md:hidden" 
                    onClick={() => setSidebarOpen(false)}
                />
            )}
        </>
    );
}
