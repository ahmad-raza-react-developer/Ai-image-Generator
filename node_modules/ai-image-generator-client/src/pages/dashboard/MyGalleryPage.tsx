import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Loader2, Download, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function MyGalleryPage() {
    const [images, setImages] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    useEffect(() => {
        const fetchImages = async () => {
            try {
                const res = await api.get("/images/my");
                setImages(res.data.images);
            } catch (error) {
                console.error("Failed to load gallery", error);
            } finally {
                setLoading(false);
            }
        };
        fetchImages();
    }, []);

    const filteredImages = images.filter(img => img.prompt.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">My Gallery</h1>
                    <p className="text-muted-foreground mt-1">View and manage your generated creations.</p>
                </div>
                <div className="relative w-full sm:w-64">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input 
                        type="text" 
                        placeholder="Search prompts..." 
                        className="pl-8 bg-background border-muted shadow-sm"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center items-center p-24">
                     <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : filteredImages.length === 0 ? (
                <div className="text-center p-16 border rounded-xl bg-card border-dashed">
                    <p className="text-muted-foreground text-lg">No beautiful creations found yet.</p>
                </div>
            ) : (
                <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 space-y-4">
                    {filteredImages.map((img) => (
                        <Card key={img.id} className="overflow-hidden group relative break-inside-avoid border-muted/50 shadow-md">
                            <img src={img.imageUrl} alt={img.prompt} className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-[1.03]" loading="lazy" />
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 pt-12">
                                <p className="text-white text-sm font-medium line-clamp-3 mb-3 leading-tight drop-shadow-md">{img.prompt}</p>
                                <div className="flex justify-end gap-2">
                                    <a href={img.imageUrl} target="_blank" rel="noreferrer" download className="bg-primary hover:bg-primary/90 text-primary-foreground h-8 w-8 rounded-md flex items-center justify-center transition-colors shadow-lg">
                                        <Download className="h-4 w-4" />
                                    </a>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
