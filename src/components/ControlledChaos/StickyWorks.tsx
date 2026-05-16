import React, { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Info, X, ArrowRight, Zap, ArrowUpRight } from "lucide-react";
import { useLang } from "./LangContext";
import { Link } from "react-router-dom";
import { slugify } from "@/pages/GameDetailPage";
import { useGames } from "./GamesContext";
import { DrawSVG } from "./DrawSVG";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";

const DEV_IMG = "https://i.pinimg.com/736x/e6/5a/66/e65a669a75d9911df9a10f59d2a3aafb.jpg";

import { StoreBioDialog } from "./StoreBioDialog";
import { SiteLogo } from "./SiteLogo";

export function StickyWorks() {
  const { lang, t } = useLang();
  const { games } = useGames();
  const scrollRef1 = useRef<HTMLDivElement>(null);
  const [isBioOpen, setIsBioOpen] = useState(false);
  
  // Mouse Drag Scroll State
  const [isDragging, setIsDragging] = useState(false);
  const [hasMoved, setHasMoved] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const features = [
    { icon: <Zap className="w-5 h-5" />, en: "Instant Game Top-Ups", ar: "شحن ألعاب فوري" },
    { icon: <Zap className="w-5 h-5" />, en: "Verified Accounts", ar: "حسابات موثقة" },
    { icon: <Zap className="w-5 h-5" />, en: "24/7 Fast Delivery", ar: "تسليم سريع 24/7" },
  ];

  const onMouseDown = (e: React.MouseEvent) => {
    if (!scrollRef1.current) return;
    setIsDragging(true);
    setHasMoved(false);
    setStartX(e.pageX - scrollRef1.current.offsetLeft);
    setScrollLeft(scrollRef1.current.scrollLeft);
  };

  const onMouseLeave = () => setIsDragging(false);
  const onMouseUp = () => setIsDragging(false);

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !scrollRef1.current) return;
    const x = e.pageX - scrollRef1.current.offsetLeft;
    const distance = Math.abs(x - startX);
    
    if (distance > 5) {
      setHasMoved(true);
      e.preventDefault();
      const walk = (x - startX) * 2;
      scrollRef1.current.scrollLeft = scrollLeft - walk;
    }
  };

  const getSortedGames = () => {
    if (!games) return [];
    const priority = ["PUBG", "Free Fire", "Call of Duty", "Genshin"];
    return [...games].sort((a, b) => {
      const aIndex = priority.findIndex(p => a.name.toLowerCase().includes(p.toLowerCase()));
      const bIndex = priority.findIndex(p => b.name.toLowerCase().includes(p.toLowerCase()));
      if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
      if (aIndex !== -1) return -1;
      if (bIndex !== -1) return 1;
      const aIsSpecial = a.section === 'special';
      const bIsSpecial = b.section === 'special';
      if (aIsSpecial && !bIsSpecial) return 1;
      if (!aIsSpecial && bIsSpecial) return -1;
      return 0;
    });
  };

  const featuredGames = getSortedGames();

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef1.current) {
      const isRTL = lang === 'ar';
      let scrollAmount = direction === 'left' ? -350 : 350;
      if (isRTL) scrollAmount = -scrollAmount;
      scrollRef1.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <section id="games" className="py-8 md:py-16 px-4 md:px-12 overflow-hidden bg-[var(--c-bg)] relative border-t-2 border-black/5">
      <div className="max-w-7xl mx-auto mb-6 md:mb-12 flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8 relative z-10">
        <div className={`w-full md:w-auto ${lang === 'ar' ? 'text-right' : 'text-left'} relative`}>
           {/* Section Logo Background */}
           <div className={`absolute top-1/2 -translate-y-1/2 ${lang === 'ar' ? '-right-6' : '-left-6'} w-24 h-24 md:w-40 md:h-40 opacity-[0.04] pointer-events-none -rotate-12 z-[-1]`}>
              <SiteLogo className="w-full h-full" />
           </div>

           <h2 className="text-xl md:text-5xl font-black uppercase tracking-tighter mb-2 md:mb-4 whitespace-nowrap relative z-10">
            <span className="text-black">{t("OUR GAMES", "الألعاب")} </span>
            <span className="text-[var(--c-purple)]">{t("AVAILABLE NOW", "المتوفرة حالياً")}</span>
          </h2>
          <DrawSVG path="M10,50 Q60,10 110,50 T210,50" className={`w-24 h-6 md:w-40 md:h-8 text-[var(--c-orange)] opacity-60 ${lang === 'ar' ? 'mr-0 ml-auto' : ''}`} />
        </div>

        <div className="flex items-center gap-2 md:gap-4 justify-center md:justify-end mt-4 md:mt-0">
          <Link to="/games" className="md:w-auto">
             <button className="md:w-auto flex items-center justify-center gap-1.5 bg-[var(--c-lime)] text-black px-6 py-2.5 md:px-10 md:py-4 border-[3px] md:border-4 border-black font-black uppercase text-xs md:text-sm shadow-[3px_3px_0px_#000] md:shadow-[5px_5px_0px_#000] hover:translate-y-[-2px] transition-all">
                {t("View All Games", "تصفح كل الألعاب")}
                <ArrowRight className={`w-4 h-4 md:w-6 md:h-6 ${lang === 'ar' ? 'rotate-180' : ''}`} />
             </button>
          </Link>
          <button 
            onClick={() => setIsBioOpen(true)}
            className="w-10 h-10 md:w-16 md:h-16 flex items-center justify-center bg-white border-[3px] md:border-4 border-black shadow-[2px_2px_0px_#000] md:shadow-[5px_5px_0px_#000] hover:bg-[var(--c-orange)] transition-all shrink-0"
          >
            <Info className="w-5 h-5 md:w-8 md:h-8" />
          </button>
        </div>
      </div>

      <StoreBioDialog isOpen={isBioOpen} onOpenChange={setIsBioOpen} />

      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
           <Link to="/games" className="group flex items-center gap-3">
              <h3 className="text-2xl md:text-4xl font-black uppercase tracking-tighter italic opacity-60 group-hover:opacity-100 group-hover:text-[var(--c-purple)] transition-all">
                 {t("QUICK SELECTION", "اختيار سريع")}
              </h3>
              <ArrowUpRight className="w-6 h-6 opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0 text-[var(--c-purple)]" />
           </Link>
           <div className="flex gap-2">
              <button onClick={() => scroll('left')} className="w-8 h-8 border-2 border-black bg-white flex items-center justify-center hover:bg-black hover:text-white transition-all shadow-[2px_2px_0px_#000]">
                 <ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={() => scroll('right')} className="w-8 h-8 border-2 border-black bg-white flex items-center justify-center hover:bg-black hover:text-white transition-all shadow-[2px_2px_0px_#000]">
                 <ChevronRight className="w-4 h-4" />
              </button>
           </div>
        </div>
        
        <div 
          ref={scrollRef1}
          onMouseDown={onMouseDown}
          onMouseLeave={onMouseLeave}
          onMouseUp={onMouseUp}
          onMouseMove={onMouseMove}
          className={`flex gap-4 md:gap-6 overflow-x-auto pb-6 scrollbar-hide snap-x cursor-grab active:cursor-grabbing select-none`}
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          style={{ scrollBehavior: isDragging ? 'auto' : 'smooth' }}
        >
          {featuredGames.map((g, i) => (
            <Link
              key={i}
              to={`/game/${slugify(g.name)}`}
              className="shrink-0 w-[140px] md:w-[190px] group snap-start pointer-events-auto"
              onClick={(e) => hasMoved && e.preventDefault()}
            >
              <div className="relative h-full flex flex-col items-center">
                 <div className="relative aspect-square w-full overflow-hidden mb-3">
                    <img src={g.image} alt={g.name} className="w-full h-full object-cover rounded-xl" />
                 </div>
                 <div className="text-center w-full">
                    <h4 className="text-[11px] md:text-sm font-black uppercase line-clamp-1 text-black/80">{g.name}</h4>
                 </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
