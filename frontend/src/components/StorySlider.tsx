import React, { useEffect, useState, useCallback, useContext, createContext, useMemo, useRef } from "react";


import { Link } from "react-router-dom";
import { useData } from "@/contexts/DataContext";

// Helper to get YouTube thumbnail
const getYouTubeThumbnail = (url: string): string | null => {
    if (!url) return null;
    const youtubeRegex = /^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    const match = url.match(youtubeRegex);
    return match ? `https://i.ytimg.com/vi/${match[1]}/hqdefault.jpg` : null;
};

// Video Play Icon
const VideoIcon = () => (
    <svg className="w-8 h-8 text-white drop-shadow-lg" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
    </svg>
);

interface Story {
    id: string;
    type: "product" | "repair" | "blog" | "tip" | "faq" | "service";
    title: string;
    thumbnailUrl: string;
    link: string;
    sortDate?: Date;
    metadata?: {
        isVideo?: boolean;
        price?: number;
        status?: string;
    };
}


const StorySlider: React.FC = () => {
   const {
  blogPosts = [],
  products = [],
  repairRequests = [],
  faqItems = [],
  servicesContent = []
} = useData();

    const scrollContainerRef = useRef<HTMLDivElement>(null);

    const stories = useMemo(() => {
        const datedStories: Story[] = [];
        const undatedStories: Story[] = [];

        // 1. Products
        products
            .filter(p => p.isPublished)
            .forEach(p => {
                datedStories.push({
                    id: `prod-${p.id}`,
                    type: "product",
                    title: p.name,
                    thumbnailUrl: p.imageUrls?.[0] || `https://picsum.photos/seed/prod-${p.id}/300/400`,
                    link: `/products/${p.id}`,
                    sortDate: new Date(p.createdAt),
                    metadata: { price: p.price }
                });
            });

        // 2. Repair Records
        repairRequests
            .filter(r => r.isPublic)
            .forEach(r => {
                datedStories.push({
                    id: `repair-${r.id}`,
                    type: "repair",
                    title: `${r.brand} ${r.tvType} Repair`,
                    thumbnailUrl: r.issueImageUrls?.[0] || `https://picsum.photos/seed/repair-${r.id}/300/400`,
                    link: `/track/${r.id}`,
                    sortDate: new Date(r.submissionDate),
                    metadata: { status: r.status }
                });
            });

        // 3. Blog Posts & Tips
        blogPosts
            .filter(p => p.status === "Published")
            .forEach(p => {
                const isVideo = !!p.videoUrl;
                const thumbnail = isVideo
                    ? getYouTubeThumbnail(p.videoUrl!) || p.imageUrls?.[0] || `https://picsum.photos/seed/blog-${p.id}/300/400`
                    : p.imageUrls?.[0] || `https://picsum.photos/seed/blog-${p.id}/300/400`;
                
                datedStories.push({
                    id: `blog-${p.id}`,
                    type: p.category === "TV Care Tip" ? "tip" : "blog",
                    title: p.title,
                    thumbnailUrl: thumbnail,
                    link: `/blog/${p.id}`,
                    sortDate: new Date(p.createdAt),
                    metadata: { isVideo: isVideo }
                });
            });

        // 4. FAQs (take a few featured ones)
        if (faqItems) {
            faqItems
                .sort((a, b) => a.order - b.order)
                .slice(0, 3) 
                .forEach(f => {
                    undatedStories.push({
                        id: `faq-${f.id}`,
                        type: "faq",
                        title: f.question,
                        thumbnailUrl: `https://picsum.photos/seed/faq-${f.id}/300/400`,
                        link: "/faq",
                    });
                });
        }

        // 5. Services (take a few featured ones)
        if (servicesContent?.serviceItems) {
            servicesContent.serviceItems
                .sort((a,b) => a.order - b.order)
                .slice(0, 3)
                .forEach(s => {
                    undatedStories.push({
                        id: `service-${s.id}`,
                        type: "service",
                        title: s.title,
                        thumbnailUrl: `https://picsum.photos/seed/service-${s.id}/300/400`,
                        link: "/services",
                    });
                });
        }
        
        datedStories.sort((a, b) => b.sortDate!.getTime() - a.sortDate!.getTime());

        return [...datedStories, ...undatedStories].slice(0, 20);

    }, [blogPosts, products, repairRequests, faqItems, servicesContent]);

    const scroll = (direction: "left" | "right") => {
        if (scrollContainerRef.current) {
            const scrollAmount = scrollContainerRef.current.clientWidth * 0.8;
            scrollContainerRef.current.scrollBy({
                left: direction === "left" ? -scrollAmount : scrollAmount,
                behavior: "smooth",
            });
        }
    };

    if (stories.length === 0) {
        return null;
    }

    const typeInfo: Record<Story["type"], { label: string, color: string }> = {
        product: { label: "Product", color: "bg-blue-500" },
        repair: { label: "Repair", color: "bg-yellow-600" },
        blog: { label: "Blog", color: "bg-green-500" },
        tip: { label: "Tip", color: "bg-cyan-500" },
        faq: { label: "FAQ", color: "bg-purple-500" },
        service: { label: "Service", color: "bg-indigo-500" }
    };

    return (
        <section className="bg-white">
            <div className="container mx-auto px-4">
               
                <div className="relative group border-t-[3px] border-b-[3px] border-gray-200">
                    <div
                        ref={scrollContainerRef}
                        className="flex space-x-2 overflow-x-auto py-4 scrollbar-hide"
                    >
                        {stories.map((story) => (
                            <Link to={story.link} key={story.id} className="block flex-shrink-0 w-24 h-40 rounded-xl shadow-lg overflow-hidden relative group/item transform transition-transform duration-300 hover:scale-105">
                                <img src={story.thumbnailUrl} alt={story.title} className="w-full h-full object-cover transition-transform duration-300 group-hover/item:scale-110" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
                                
                                <span className={`absolute top-2 left-2 text-white text-[10px] font-bold px-2 py-0.5 rounded-full ${typeInfo[story.type].color}`}>
                                    {typeInfo[story.type].label}
                                </span>

                                {story.metadata?.isVideo && (
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                                        <VideoIcon />
                                    </div>
                                )}
                                
                                <div className="absolute bottom-2 left-2 right-2">
                                    <p className="text-white text-sm font-semibold leading-tight drop-shadow-md line-clamp-3">
                                        {story.title}
                                    </p>
                                    {story.type === "product" && story.metadata?.price && (
                                        <p className="text-yellow-300 text-xs font-bold mt-1 text-right">Rs. {story.metadata.price.toLocaleString()}</p>
                                    )}
                                    {story.type === "repair" && story.metadata?.status && (
                                        <p className="text-cyan-300 text-[10px] font-semibold mt-1 text-right truncate">{story.metadata.status}</p>
                                    )}
                                </div>
                            </Link>
                        ))}
                    </div>
                    {/* Scroll Buttons */}
                    <button onClick={() => scroll("left")} className="absolute top-1/2 left-2 transform -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 rounded-full p-2 shadow-md flex opacity-75 md:opacity-0 group-hover:opacity-100 transition-opacity z-10" aria-label="Scroll left">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                    </button>
                    <button onClick={() => scroll("right")} className="absolute top-1/2 right-2 transform -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 rounded-full p-2 shadow-md flex opacity-75 md:opacity-0 group-hover:opacity-100 transition-opacity z-10" aria-label="Scroll right">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                    </button>
                </div>
            </div>
            <style>{`.scrollbar-hide::-webkit-scrollbar { display: none; } .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }`}</style>
        </section>
    );
};

export default StorySlider;
