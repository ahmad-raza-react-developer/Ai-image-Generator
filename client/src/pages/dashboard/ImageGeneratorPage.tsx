import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Download, Wand2, Image as ImageIcon, Sparkles } from "lucide-react";

export default function ImageGeneratorPage() {
    const { user, refreshUser } = useAuth();
    const [prompt, setPrompt] = useState("");
    const [negativePrompt, setNegativePrompt] = useState("");
    const [style, setStyle] = useState("realistic");
    const [resolution, setResolution] = useState("512x512");
    const [model, setModel] = useState("gemini-1.5-flash");
    const [isGenerating, setIsGenerating] = useState(false);
    const [resultImage, setResultImage] = useState<any>(null);

    const cost = model === "gemini-1.5-pro" ? 10 : 3;

    const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt) {
            toast.error("Please enter a prompt");
            return;
        }
        if ((user?.tokensRemaining || 0) < cost) {
            toast.error("Insufficient tokens. Please upgrade your plan.");
            return;
        }

        setIsGenerating(true);
        setResultImage(null);
        try {
            const res = await api.post("/images/generate", {
                prompt,
                negativePrompt,
                style,
                resolution,
                model
            });
            setResultImage(res.data.image);
            toast.success("Image generated successfully!");
            await refreshUser();
        } catch (error: any) {
            toast.error(error.response?.data?.error || "Failed to generate image.");
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="grid lg:grid-cols-12 gap-6 animate-in fade-in duration-500 max-w-7xl mx-auto">
            <div className="lg:col-span-4 space-y-6">
                <Card className="shadow-2xl border-0 ring-1 ring-border/50 rounded-2xl overflow-hidden bg-card/95 backdrop-blur-sm">
                    <CardHeader className="bg-primary/5 pb-5 border-b border-primary/10">
                        <CardTitle className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
                             <div className="p-2 bg-primary/20 rounded-xl">
                                <Sparkles className="h-5 w-5 text-primary" />
                             </div>
                             AI Generator
                        </CardTitle>
                        <CardDescription className="font-medium text-foreground/60 mt-1">Configure your image parameters.</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <form onSubmit={handleGenerate} className="space-y-5 text-left">
                            <div className="space-y-2">
                                <Label className="font-bold text-foreground/80">Prompt</Label>
                                <textarea 
                                    className="flex w-full rounded-xl border border-input bg-muted/20 px-4 py-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:border-primary/50 shadow-inner min-h-[110px] transition-all resize-y"
                                    placeholder="A futuristic city in the clouds..."
                                    value={prompt}
                                    onChange={(e) => setPrompt(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="font-bold text-foreground/80">Negative Prompt <span className="text-xs text-muted-foreground font-normal italic ml-1">(optional)</span></Label>
                                <Input 
                                    placeholder="blur, ugly, bad anatomy..."
                                    value={negativePrompt}
                                    onChange={(e) => setNegativePrompt(e.target.value)}
                                    className="h-11 rounded-xl bg-muted/20 shadow-inner focus-visible:ring-primary/50 transition-all border-input"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="font-bold text-foreground/80">Style</Label>
                                    <select 
                                        className="flex h-11 w-full rounded-xl border border-input bg-muted/20 px-3 py-2 text-sm shadow-inner focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 transition-all cursor-pointer font-medium"
                                        value={style}
                                        onChange={(e) => setStyle(e.target.value)}
                                    >
                                        <option value="realistic">Photorealistic</option>
                                        <option value="anime">Anime</option>
                                        <option value="cyberpunk">Cyberpunk</option>
                                        <option value="oil painting">Oil Paint</option>
                                        <option value="3d render">3D Render</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <Label className="font-bold text-foreground/80">Resolution</Label>
                                    <select 
                                        className="flex h-11 w-full rounded-xl border border-input bg-muted/20 px-3 py-2 text-sm shadow-inner focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 transition-all cursor-pointer font-medium"
                                        value={resolution}
                                        onChange={(e) => setResolution(e.target.value)}
                                    >
                                        <option value="512x512">512x512</option>
                                        <option value="768x768">768x768</option>
                                        <option value="1024x1024">1024x1024</option>
                                    </select>
                                </div>
                            </div>
                            <div className="space-y-2 pt-2">
                                <Label className="font-bold text-foreground/80">AI Model</Label>
                                <select 
                                    className="flex h-11 w-full rounded-xl border border-input bg-muted/20 px-3 py-2 text-sm shadow-inner focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 transition-all cursor-pointer font-medium"
                                    value={model}
                                    onChange={(e) => setModel(e.target.value)}
                                >
                                    <option value="gemini-1.5-flash">Gemini Flash (3 tokens)</option>
                                    <option value="gemini-1.5-pro">Gemini Pro (10 tokens)</option>
                                </select>
                            </div>
                            <div className="pt-4">
                                <Button 
                                    type="submit" 
                                    className="w-full h-14 rounded-xl font-extrabold text-[15px] shadow-xl hover:-translate-y-0.5 transition-all bg-gradient-to-r from-[#5409DA] to-[#4E71FF] text-white hover:opacity-95 active:scale-[0.98] border-none" 
                                    disabled={isGenerating}
                                >
                                    {isGenerating ? (
                                        <><Loader2 className="mr-3 h-5 w-5 animate-spin" /> Generating...</>
                                    ) : (
                                        <>
                                            <Wand2 className="mr-2 h-5 w-5" />
                                            Generate Image 
                                            <span className="ml-2 px-2 py-0.5 bg-white/20 rounded-md text-xs font-bold leading-none backdrop-blur-sm self-center">-{cost} tokens</span>
                                        </>
                                    )}
                                </Button>
                                {(user?.tokensRemaining || 0) < 10 && (
                                    <p className="text-xs text-destructive text-center mt-3 font-bold bg-destructive/10 py-2 rounded-lg">
                                        Warning: Tokens running low.
                                    </p>
                                )}
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>

            <div className="lg:col-span-8 flex flex-col pt-0">
                <Card className="flex-1 flex flex-col relative overflow-hidden bg-gradient-to-br from-muted/30 to-muted/10 border-dashed rounded-2xl border-2 border-border/80 shadow-inner">
                    <div className="flex-1 flex items-center justify-center p-8 min-h-[500px]">
                        {isGenerating ? (
                            <div className="flex flex-col items-center justify-center text-muted-foreground animate-pulse">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-primary/30 blur-2xl rounded-full scale-150" />
                                    <Loader2 className="h-14 w-14 animate-spin mb-6 text-primary relative z-10" />
                                </div>
                                <p className="font-bold text-lg text-foreground tracking-tight z-10">Brewing magic with Gemini AI...</p>
                                <p className="text-sm mt-2 opacity-60 font-medium">This might take ~15 seconds.</p>
                            </div>
                        ) : resultImage ? (
                            <div className="relative group w-full flex flex-col items-center h-full justify-center animate-in zoom-in-95 duration-500">
                                <img src={resultImage.imageUrl} alt="Generated" className="max-w-full max-h-[70vh] object-contain rounded-xl shadow-2xl border border-border/50 bg-background/50 backdrop-blur-sm" />
                                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                                    <Button size="icon" className="shadow-2xl backdrop-blur-md bg-background/50 hover:bg-background border" asChild>
                                        <a href={resultImage.imageUrl} download="generated-image.jpg" target="_blank" rel="noreferrer">
                                            <Download className="h-5 w-5 text-foreground" />
                                        </a>
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center text-muted-foreground text-center px-4 max-w-sm">
                                <div className="p-6 bg-background rounded-full mb-6 shadow-sm border border-border/50">
                                    <ImageIcon className="h-16 w-16 opacity-30 text-primary" />
                                </div>
                                <h3 className="text-2xl font-extrabold text-foreground tracking-tight">Awaiting your imagination</h3>
                                <p className="text-[15px] mt-3 font-medium text-muted-foreground leading-relaxed">Configure your parameters on the left and click generate to create something stunning.</p>
                            </div>
                        )}
                    </div>
                    {resultImage && (
                        <div className="p-5 border-t bg-card/95 backdrop-blur-xl animate-in slide-in-from-bottom flex flex-col gap-2">
                            <div className="flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-primary" />
                                <p className="text-sm font-bold text-foreground uppercase tracking-wider">Prompt used:</p>
                            </div>
                            <p className="text-[15px] text-foreground font-medium leading-relaxed bg-muted/40 p-4 rounded-xl border border-border/50 shadow-inner">"{resultImage.prompt}"</p>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
}
