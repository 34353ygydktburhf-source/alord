import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useLang } from "./LangContext";
import { useBanners } from "./BannersContext";
import { motion, AnimatePresence } from "framer-motion";

export function Hero() {
  const { lang, t } = useLang();
  const { banners } = useBanners();
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (banners.length === 0) return;
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [banners.length]);

  if (banners.length === 0) return null;

  const next = () => setCurrentIndex(prev => (prev + 1) % banners.length);
  const prev = () => setCurrentIndex(prev => (prev - 1 + banners.length) % banners.length);

  return (
    <section className="relative pt-24 md:pt-32 pb-12 overflow-hidden bg-[var(--c-bg)]">
      {/* Grid Background - Simplified */}
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 49px, var(--c-ink) 49px, var(--c-ink) 50px), repeating-linear-gradient(90deg, transparent, transparent 49px, var(--c-ink) 49px, var(--c-ink) 50px)",
          backgroundSize: "50px 50px",
        }}
      />

      <div className="max-w-7xl mx-auto px-4 md:px-12 relative z-10">
        {/* Main Slider Area - Cross-fade without gaps */}
        <div className="relative group h-[180px] sm:h-[250px] md:h-[400px] w-full border-4 border-black shadow-[10px_10px_0px_rgba(0,0,0,0.1)] overflow-hidden bg-black rounded-2xl md:rounded-3xl">
          <AnimatePresence initial={false}>
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: "linear" }}
              className="absolute inset-0"
            >
              {banners[currentIndex].link ? (
                <Link to={banners[currentIndex].link} className="block w-full h-full">
                  <img 
                    src={banners[currentIndex].image} 
                    alt={banners[currentIndex].title || "Banner"} 
                    className="w-full h-full object-cover"
                    style={{ objectPosition: banners[currentIndex].position || 'center' }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                </Link>
              ) : (
                <div className="w-full h-full">
                  <img 
                    src={banners[currentIndex].image} 
                    alt={banners[currentIndex].title || "Banner"} 
                    className="w-full h-full object-cover"
                    style={{ objectPosition: banners[currentIndex].position || 'center' }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Controls - Premium Glass Style - Hidden on mobile, show on hover on desktop */}
          <div className="absolute inset-y-0 left-0 hidden md:flex items-center px-4 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
             <button onClick={prev} className="w-10 h-10 bg-black/20 backdrop-blur-md border-2 border-white/30 text-white flex items-center justify-center hover:bg-white hover:text-black transition-all rounded-full">
               <ChevronLeft className="w-6 h-6" />
             </button>
          </div>
          <div className="absolute inset-y-0 right-0 hidden md:flex items-center px-4 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
             <button onClick={next} className="w-10 h-10 bg-black/20 backdrop-blur-md border-2 border-white/30 text-white flex items-center justify-center hover:bg-white hover:text-black transition-all rounded-full">
               <ChevronRight className="w-6 h-6" />
             </button>
          </div>
        </div>

        {/* Offers Bar - Matching user screenshots */}
        <div className="mt-8 md:mt-12 flex flex-col md:flex-row items-center justify-between border-b-4 border-black pb-4 gap-4">
           <Link to="/games" className="flex items-center gap-4 group cursor-pointer">
              <span className="text-sm font-black uppercase flex items-center gap-2">
                {t("View All Offers", "عرض المزيد")}
                <ChevronLeft className={`w-4 h-4 transition-transform group-hover:-translate-x-1 ${lang === 'ar' ? '' : 'rotate-180'}`} />
              </span>
           </Link>

           <div className="relative flex-1 mx-8 hidden md:block">
              <div className="h-1 bg-black/10 w-full" />
              <div className="h-1 bg-black absolute top-0 left-0 w-1/3" />
           </div>

           <div className="flex items-center">
              <div className="bg-black text-white px-8 py-2 font-black uppercase text-sm skew-x-[-15deg]">
                 <span className="inline-block skew-x-[15deg]">{t("Best Offers", "أفضل العروض")}</span>
              </div>
           </div>
        </div>
      </div>
    </section>
  );
}
