import React, { useState, useEffect } from "react";
import { Heart, Search, Filter, X, ArrowUpRight, ArrowLeft, Languages, Loader2, CheckCircle, Flame, Star, Trophy, Sparkles, Package, MessageCircle, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { SiteLogo } from "@/components/ControlledChaos/SiteLogo";
import { useGames } from "@/components/ControlledChaos/GamesContext";
import { useSettings } from "@/components/ControlledChaos/SettingsContext";
import { GlobalStyles } from "@/components/ControlledChaos/GlobalStyles";
import { BrutalButton } from "@/components/ControlledChaos/BrutalButton";
import { Link } from "react-router-dom";
import { slugify } from "@/pages/GameDetailPage";
import { useLang } from "@/components/ControlledChaos/LangContext";
import { useWallet } from "@/components/ControlledChaos/WalletContext";
import { GemIcon } from "@/components/ControlledChaos/GemIcon";
import { useLogin } from "@/components/ControlledChaos/LoginContext";
import { useMonthlyStore } from "@/components/ControlledChaos/MonthlyStoreContext";
import { useOrders } from "@/components/ControlledChaos/OrderContext";
import { UserOrderChatModal } from "@/components/ControlledChaos/UserOrderChatModal";
import { formatGems } from "@/lib/utils";
import { MessageSquare, Menu } from "lucide-react";
import { BrutalEmoji } from "@/components/ControlledChaos/BrutalEmoji";
import { NavDropdown } from "@/components/ControlledChaos/NavDropdown";
import { useBanners } from "@/components/ControlledChaos/BannersContext";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";

type Category = "all" | "mobile" | "pc";

export default function GamesPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category>("all");
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [currentBanner, setCurrentBanner] = useState(0);
  const { banners } = useBanners();
  const nextBanner = () => banners.length > 0 && setCurrentBanner(prev => (prev + 1) % banners.length);
  const prevBanner = () => banners.length > 0 && setCurrentBanner(prev => (prev - 1 + banners.length) % banners.length);
  const { lang, toggleLang, t } = useLang();
  const { games } = useGames();
  const { settings } = useSettings();
  const { balance } = useWallet();
  const { isLoggedIn } = useLogin();
  const { status: monthlyStatus, discount: monthlyDiscount, selectedGameId: monthlySelectedGameId } = useMonthlyStore();
  const isMonthlyConfirmed = monthlyStatus === 'confirmed';
  const { addOrder, addChatMessage } = useOrders();
  const { userData } = useLogin();
  
  const [favorites, setFavorites] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem("al-lord-favorites") || "[]"); } catch { return []; }
  });

  const [orderCheck, setOrderCheck] = useState<{isOpen: boolean, game: string, step: "checking"|"success"}>({
    isOpen: false,
    game: "",
    step: "checking"
  });

  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > window.innerHeight / 2) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleDirectOrder = (e: React.MouseEvent, gameName: string) => {
    e.preventDefault();
    setOrderCheck({ isOpen: true, game: gameName, step: "checking" });
    
    setTimeout(() => {
      setOrderCheck(prev => ({ ...prev, step: "success" }));
      setTimeout(() => {
        const userContact = localStorage.getItem("user_contact") || (lang === "ar" ? "زائر" : "Guest");
        const msg = lang === "ar" 
          ? `مرحباً، أريد شحن لعبة ${gameName} بشكل مباشر. اسم الحساب في الموقع: ${userContact}`
          : `Hello, I want to top up ${gameName} directly. My account contact: ${userContact}`;
        window.open(`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(msg)}`, "_blank");
        setOrderCheck(prev => ({ ...prev, isOpen: false }));
      }, 1500);
    }, 2000);
  };

  useEffect(() => {
    localStorage.setItem("al-lord-favorites", JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (name: string) => {
    setFavorites((prev) => prev.includes(name) ? prev.filter((f) => f !== name) : [...prev, name]);
  };

  const filtered = games.filter((g) => {
    const matchSearch = g.name.toLowerCase().includes(search.toLowerCase());
    const matchCategory = category === "all" || g.category === category;
    const matchesFavorites = !showFavoritesOnly || favorites.includes(g.name);
    return matchSearch && matchCategory && matchesFavorites;
  });

  // Entrance animation for cards
  useEffect(() => {
    if (filtered.length > 0) {
      gsap.to(".game-card", {
        opacity: 1,
        y: 0,
        stagger: 0.05,
        duration: 0.8,
        ease: "power4.out",
        overwrite: "auto"
      });
    }
  }, [filtered, category]);

  // Banner rotation logic (every 5 seconds)
  useEffect(() => {
    if (banners && banners.length > 1) {
      const timer = setInterval(() => {
        setCurrentBanner(prev => (prev + 1) % banners.length);
      }, 5000); 
      return () => clearInterval(timer);
    }
  }, [banners]);

  const categories: { label: string; value: Category }[] = [
    { label: "All Games", value: "all" },
    { label: "Mobile", value: "mobile" },
    { label: "PC / Console", value: "pc" },
  ];

  const [showServicesFolder, setShowServicesFolder] = useState(false);
  const [activeService, setActiveService] = useState<any>(null);
  const [activeChatOrderId, setActiveChatOrderId] = useState<string | null>(null);

  const sectionsData = [
    { id: "games", titleAr: "الألعاب", titleEn: "Games", data: filtered.filter(g => g.section === "games" || !g.section), icon: Flame, color: "text-[var(--c-orange)]" },
    { id: "social", titleAr: "السوشيال ميديا", titleEn: "Social Media", data: filtered.filter(g => g.section === "social"), icon: Sparkles, color: "text-[#b084ff]" },
    { id: "subscriptions", titleAr: "الاشتراكات", titleEn: "Subscriptions", data: filtered.filter(g => g.section === "subscriptions"), icon: Trophy, color: "text-[var(--c-lime)]" },
    { id: "special", titleAr: "خدمات مميزة", titleEn: "Special Services", data: filtered.filter(g => g.section === "special"), icon: Star, color: "text-red-500" }
  ];

  const gamesSection = sectionsData.find(s => s.id === "games")!;
  const serviceSections = sectionsData.filter(s => s.id !== "games" && s.data.length > 0);
  const allServices = serviceSections.flatMap(section => 
    section.data.map(g => ({ ...g, sectionTitle: lang === 'ar' ? section.titleAr : section.titleEn }))
  );

  return (
    <>
      <GlobalStyles />
      <div className="min-h-screen relative overflow-hidden" style={{ backgroundColor: "var(--c-bg)", color: "var(--c-ink)" }}>
        {/* BACKGROUND DECORATIVE LOGOS (WATERMARKS) */}
        <div className="absolute inset-0 z-0 pointer-events-none opacity-[0.035]">
          <div className="absolute top-[15%] -left-12 rotate-[15deg]">
             <SiteLogo className="w-64 h-64 md:w-80 md:h-80" />
          </div>
          <div className="absolute top-[45%] -right-16 -rotate-[20deg]">
             <SiteLogo className="w-72 h-72 md:w-96 md:h-96" />
          </div>
          <div className="absolute bottom-[15%] left-[10%] rotate-[35deg]">
             <SiteLogo className="w-56 h-56 md:w-72 md:h-72" />
          </div>
        </div>

        {/* Header */}
        <div className="relative z-10 border-b-4 border-[var(--c-ink)] px-4 py-3 md:px-8 md:py-5 flex items-center justify-between">
          <div className="flex items-center gap-2 md:gap-4">
            <NavDropdown />
            <Link to="/" className="flex items-center gap-1.5 text-sm font-bold uppercase hover:text-[var(--c-orange)] transition-colors">
              <ArrowLeft className="w-4 h-4" /> {t("Back", "رجوع")}
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={toggleLang} className="flex items-center gap-1 hover:text-[var(--c-lime)] transition-colors cursor-pointer text-sm font-bold uppercase">
              <Languages className="w-4 h-4" />
              {lang === "en" ? "عربي" : "EN"}
            </button>
            {isLoggedIn && (
              <Link
                to="/buy-gems"
                className="flex flex-row items-center gap-1.5 border-2 px-2 py-1 transition-all text-xs font-black hover:-translate-y-0.5 cursor-pointer bg-[#b084ff] text-black border-black shadow-[2px_2px_0px_#000] hover:shadow-[3px_3px_0px_#000]"
              >
                <span>{formatGems(balance)}</span>
                <GemIcon size={13} />
              </Link>
            )}
          </div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-12">
          {/* Title */}
          <h1 className="text-4xl md:text-6xl font-black uppercase mb-8">
            <span className="font-marker text-[var(--c-orange)]">All</span> Games
          </h1>

          {/* Search & Filters Section */}
          <div className="flex flex-col gap-6 mb-12">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Refined Search Bar */}
              <div className="relative flex-1 group">
                <div className="absolute inset-0 bg-[var(--c-orange)] translate-x-2 translate-y-2 border-4 border-black group-focus-within:translate-x-1 group-focus-within:translate-y-1 transition-transform" />
                <div className="relative flex items-center bg-white border-4 border-black">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none z-10">
                    <Search className="w-5 h-5 text-black/40 group-focus-within:text-[var(--c-orange)] transition-colors" />
                  </div>
                  <input
                    type="text"
                    placeholder={t("Search games...", "ابحث عن اللعبة...")}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 text-xl font-bold bg-transparent focus:outline-none"
                    dir="auto"
                  />
                  {search && (
                    <button onClick={() => setSearch("")} className="px-4 text-red-500 hover:scale-110 transition-transform flex-shrink-0">
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            </div>


            {/* Advertisement Banner (Slideshow) - Unified System */}
            {banners && banners.length > 0 && (
              <div className="relative group overflow-hidden rounded-2xl md:rounded-3xl border-4 border-black h-[180px] sm:h-[250px] md:h-[400px] bg-black mb-1 md:mb-6 shadow-[10px_10px_0px_rgba(0,0,0,0.1)]">
                <AnimatePresence mode="wait">
                   <motion.div
                     key={currentBanner}
                     initial={{ opacity: 0 }}
                     animate={{ opacity: 1 }}
                     exit={{ opacity: 0 }}
                     transition={{ duration: 0.6, ease: "linear" }}
                     className="absolute inset-0"
                   >
                     {banners[currentBanner].link ? (
                       <Link to={banners[currentBanner].link} className="block w-full h-full">
                         <img 
                           src={banners[currentBanner].image} 
                           className="w-full h-full object-cover" 
                           style={{ objectPosition: banners[currentBanner].position || 'center' }}
                         />
                         <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                       </Link>
                     ) : (
                       <div className="w-full h-full">
                         <img 
                           src={banners[currentBanner].image} 
                           className="w-full h-full object-cover" 
                           style={{ objectPosition: banners[currentBanner].position || 'center' }}
                         />
                         <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                       </div>
                     )}
                   </motion.div>
                </AnimatePresence>

                {/* Controls - Hidden on mobile, show on hover on desktop */}
                <div className="absolute inset-y-0 left-0 hidden md:flex items-center px-4 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                   <button onClick={prevBanner} className="w-10 h-10 bg-black/20 backdrop-blur-md border-2 border-white/30 text-white flex items-center justify-center hover:bg-white hover:text-black transition-all rounded-full">
                     <ChevronLeft className="w-6 h-6" />
                   </button>
                </div>
                <div className="absolute inset-y-0 right-0 hidden md:flex items-center px-4 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                   <button onClick={nextBanner} className="w-10 h-10 bg-black/20 backdrop-blur-md border-2 border-white/30 text-white flex items-center justify-center hover:bg-white hover:text-black transition-all rounded-full">
                     <ChevronRight className="w-6 h-6" />
                   </button>
                </div>
              </div>
            )}
          </div>

          {/* Results count & Info Display */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-2 md:mb-6 gap-2 w-full">
            <div className="flex flex-row items-center justify-between lg:justify-start gap-2 sm:gap-6 w-full lg:w-auto">
              <div className="flex flex-col">
                <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-[var(--c-orange)] mb-0 md:mb-1">{t("Catalogue", "كتالوج الألعاب")}</span>
                <p className="text-lg md:text-4xl font-black uppercase leading-none">
                  {category === "all" ? t("All Titles", "كل العناوين") : category === "mobile" ? t("Mobile Hits", "ألعاب الجوال") : t("PC Classics", "ألعاب الكمبيوتر")}
                </p>
              </div>
              <div className="h-12 w-1.5 bg-black/10 rotate-12 hidden sm:block" />
              <p className="inline-flex w-fit text-[10px] md:text-xs font-bold uppercase tracking-widest opacity-80 bg-black/5 px-2 py-1 md:px-3 md:py-1.5 border border-dashed border-black/20">
                {lang === "ar" 
                  ? `${filtered.length} لعبة`
                  : `${filtered.length} TITLES`
                }
              </p>
            </div>
            
            <div className="flex flex-row items-center gap-2 w-full lg:w-auto mt-1 lg:mt-0">
              {favorites.length > 0 && (
                <button 
                  onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                  className={`flex-1 lg:flex-none flex justify-center items-center gap-1 text-[10px] md:text-xs font-bold uppercase px-2 py-1.5 md:px-4 md:py-2 border-2 md:border-4 border-black shadow-[2px_2px_0px_#000] md:shadow-[4px_4px_0px_#000] hover:translate-y-[-2px] hover:shadow-[4px_4px_0px_#000] md:hover:shadow-[6px_6px_0px_#000] active:translate-y-0 transition-all ${showFavoritesOnly ? 'bg-[var(--c-lime)] text-black' : 'bg-red-500 text-white'}`}
                >
                  <Heart className={`w-3.5 h-3.5 md:w-4.5 md:h-4.5 ${showFavoritesOnly ? 'fill-black' : 'fill-white'}`} />
                  {showFavoritesOnly ? t("All", "الكل") : `${t("Favorites", "المفضلة")} (${favorites.length})`}
                </button>
              )}
              {/* ── Sell Account Button ── */}
              <Link
                to="/community"
                className="group relative flex-1 lg:flex-none overflow-hidden"
              >
                <div className="absolute inset-0 bg-[var(--c-lime)] translate-x-1.5 translate-y-1.5 md:translate-x-2 md:translate-y-2 border-2 md:border-4 border-black group-hover:translate-x-0 group-hover:translate-y-0 transition-transform duration-200" />
                <div className="relative flex items-center justify-center gap-2 bg-black text-[var(--c-lime)] border-2 md:border-4 border-black px-3 py-2 md:px-5 md:py-2.5 group-hover:-translate-y-px group-hover:-translate-x-px transition-transform duration-200">
                  <div className="absolute inset-0 -skew-x-12 bg-gradient-to-r from-transparent via-[var(--c-lime)]/10 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700 ease-in-out" />
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--c-lime)] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--c-lime)]" />
                  </span>
                  <span className="text-[10px] md:text-xs font-black uppercase tracking-wider whitespace-nowrap leading-none">
                    {t("Sell Account", "اعرض حسابك")}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
                </div>
              </Link>
            </div>
          </div>

          {/* Sections Rendering */}
          <div className="flex flex-col gap-12 md:gap-20 relative">
            {/* Games Section (Always Visible) */}
            <div className="section-container animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className={`flex items-center gap-3 md:gap-4 mb-6 md:mb-10 border-b-8 border-black pb-4 ${lang === 'ar' ? 'flex-row-reverse text-right' : ''}`}>
                <div className="w-12 h-12 md:w-16 md:h-16 bg-black flex items-center justify-center border-4 border-black shadow-[6px_6px_0px_var(--c-orange)] -rotate-3 hover:rotate-3 transition-transform">
                  <Flame className="w-6 h-6 md:w-8 md:h-8 text-[var(--c-orange)]" />
                </div>
                <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight">
                  {lang === 'ar' ? gamesSection.titleAr : gamesSection.titleEn}
                </h2>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 md:gap-6 relative">
                {/* Permanent Gem Store Card */}
                <Link 
                  to="/buy-gems"
                  className="game-card group relative aspect-square overflow-hidden rounded-2xl md:rounded-3xl shadow-[4px_4px_0px_#000] hover:shadow-[8px_8px_0px_#b084ff] hover:-translate-y-2 transition-all duration-500 bg-[#121016] flex flex-col items-center justify-center border-2 md:border-4 border-black"
                  style={{ opacity: 0, transform: 'translateY(20px)' }}
                >
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,#b084ff_0%,transparent_60%)] opacity-40 group-hover:opacity-70 transition-opacity" />
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20" />
                  
                  <div className="relative z-10 flex flex-col items-center gap-1 md:gap-3 text-center p-1 md:p-2 w-full">
                    <div className="relative">
                      <div className="absolute inset-0 bg-[#b084ff] blur-xl opacity-0 group-hover:opacity-40 transition-opacity" />
                      <div className="w-10 h-10 sm:w-14 sm:h-14 md:w-20 md:h-20 bg-black rounded-xl md:rounded-2xl flex items-center justify-center border-2 md:border-4 border-[#b084ff] shadow-[2px_2px_0px_#b084ff] md:shadow-[4px_4px_0px_#b084ff] group-hover:rotate-6 group-hover:scale-110 transition-all">
                        <GemIcon size={20} className="sm:hidden text-[#b084ff] drop-shadow-[0_0_10px_#b084ff]" />
                        <GemIcon size={40} className="hidden sm:block text-[#b084ff] drop-shadow-[0_0_10px_#b084ff]" />
                      </div>
                    </div>
                    
                    <div className="space-y-0.5 md:space-y-1">
                      <span className="block text-[9px] sm:text-[11px] md:text-sm font-black uppercase text-white tracking-tighter leading-none group-hover:text-[#b084ff] transition-colors px-1">
                        {t("GEM STORE", "متجر الجواهر")}
                      </span>
                      <div className="inline-block bg-[#b084ff] text-black px-1 md:px-2 py-0.5 text-[7px] md:text-[10px] font-black uppercase rounded-sm">
                        {t("PRO RECHARGE", "شحن بريميوم")}
                      </div>
                    </div>
                  </div>

                  <div className="absolute -bottom-2 -right-2 opacity-10 group-hover:opacity-30 transition-opacity">
                    <GemIcon size={60} className="sm:size-[80px] text-white" />
                  </div>
                  
                  <div className="absolute top-1 right-1 md:top-2 md:right-2 flex gap-0.5 md:gap-1">
                    <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-[#b084ff] animate-ping" />
                    <Sparkles className="w-3 h-3 md:w-4 md:h-4 text-white animate-pulse" />
                  </div>
                </Link>

                {gamesSection.data.map((g, i) => {
                  const slug = slugify(g.name);
                  const isMonthly = isMonthlyConfirmed && (
                    monthlySelectedGameId === g.id ||
                    monthlySelectedGameId === slug
                  );
                  const totalDiscount = (g.discount || 0) + (isMonthly ? (monthlyDiscount || 0) : 0);

                  return (
                    <Link 
                      key={i} 
                      to={`/game/${slug}`}
                      className="game-card group relative aspect-square overflow-hidden rounded-xl md:rounded-2xl transition-all duration-300 bg-white"
                      style={{ opacity: 0, transform: 'translateY(20px)' }}
                    >
                      <img src={g.image} alt={g.name} loading="lazy" className="absolute inset-0 w-full h-full object-cover z-0" />
                      
                      {totalDiscount > 0 && (
                        <div className="absolute top-1 left-1 md:top-2 md:left-2 bg-red-600 text-white text-[10px] md:text-xs font-black px-1.5 py-0.5 md:px-2 md:py-1 rounded-sm shadow-md z-20 flex flex-col items-center">
                          <span className="leading-none">-{totalDiscount}%</span>
                          {isMonthly && <span className="text-[6px] md:text-[8px] uppercase tracking-tighter opacity-80">{t("SPECIAL DISCOUNT", "خصم متجر الشهري")}</span>}
                        </div>
                      )}

                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleFavorite(g.name);
                        }}
                        className="absolute top-1 right-1 md:top-2 md:right-2 z-20 w-7 h-7 md:w-9 md:h-9 bg-white/80 border border-black/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-white shadow-sm rounded-full"
                      >
                        <Heart className={`w-3.5 h-3.5 md:w-4.5 md:h-4.5 ${favorites.includes(g.name) ? "fill-red-500 text-red-500" : "text-black"}`} />
                      </button>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="section-container">
               <div className="flex flex-col gap-6">
                  <div 
                    onClick={() => setShowServicesFolder(true)}
                    className="relative w-full max-w-sm mx-auto cursor-pointer group transition-all duration-500"
                  >
                     <div className="absolute inset-0 bg-black translate-x-2 translate-y-2 border-2 border-black group-hover:translate-x-0 group-hover:translate-y-0 transition-transform" />
                     <div className="relative border-4 border-black p-3 md:p-4 flex items-center justify-between transition-all bg-black text-white group-hover:bg-[var(--c-lime)] group-hover:text-black">
                        <div className="flex items-center gap-3">
                           <div className="w-10 h-10 md:w-14 md:h-14 flex items-center justify-center border-2 border-white/20 bg-white/10 group-hover:border-black group-hover:bg-black transition-all">
                              <Package className="w-5 h-5 md:w-8 md:h-8 text-[var(--c-lime)] group-hover:animate-bounce" />
                           </div>
                           <div>
                              <h2 className="text-sm md:text-xl font-black uppercase leading-none mb-1">{t("Browse Services", "تصفح الخدمات")}</h2>
                              <p className="text-[7px] md:text-[9px] font-bold uppercase opacity-50 tracking-widest">
                                 {allServices.length} {t("Special Items", "خدمة متاحة")}
                              </p>
                           </div>
                        </div>
                        <Plus className="w-5 h-5 md:w-6 md:h-6 rotate-0 group-hover:rotate-90 transition-transform" />
                     </div>
                  </div>
               </div>
            </div>
          </div>

          {showServicesFolder && (
            <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
               <div className="relative w-full max-w-4xl bg-[#fffbf0] border-8 border-black shadow-[20px_20px_0px_#000] flex flex-col max-h-[85vh] overflow-hidden">
                  <div className="p-6 border-b-8 border-black bg-black text-white flex items-center justify-between">
                     <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-[var(--c-lime)] border-4 border-black flex items-center justify-center -rotate-6">
                           <Package className="w-7 h-7 text-black" />
                        </div>
                        <h3 className="text-2xl font-black uppercase leading-none tracking-tighter">{t("Premium Services Folder", "مجلد الخدمات المميزة")}</h3>
                     </div>
                     <button onClick={() => setShowServicesFolder(false)} className="w-12 h-12 bg-white border-4 border-black flex items-center justify-center text-black hover:bg-[var(--c-orange)] transition-all shadow-[4px_4px_0px_#000]">
                        <X className="w-6 h-6" />
                     </button>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto p-4 md:p-10 space-y-6 md:space-y-10">
                     <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 md:gap-8">
                        {allServices.map((g, i) => (
                           <div key={i} className="flex flex-col items-center gap-2 md:gap-3 group">
                              <button 
                                onClick={() => setActiveService(g)}
                                className="relative w-full aspect-square overflow-hidden rounded-xl md:rounded-3xl border-2 md:border-4 border-black shadow-[4px_4px_0px_#000] md:shadow-[6px_6px_0px_#000] group-hover:shadow-[8px_8px_0px_var(--c-orange)] group-hover:-translate-y-1 md:group-hover:-translate-y-2 transition-all duration-300 bg-white p-0"
                              >
                                <img src={g.image} alt={g.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-all duration-300" />
                                <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                              </button>
                              <div className="text-center mt-1">
                                 <span className="text-[10px] md:text-[14px] font-black uppercase leading-tight text-black tracking-tight whitespace-nowrap">
                                    {g.name}
                                 </span>
                              </div>
                           </div>
                        ))}
                     </div>

                     <div className="bg-black p-5 md:p-8 border-4 md:border-8 border-black shadow-[8px_8px_0px_var(--c-lime)] md:shadow-[12px_12px_0px_var(--c-lime)] text-center flex flex-col items-center gap-3 md:gap-4">
                        <h4 className="text-lg md:text-3xl font-black uppercase text-white">{t("Need Custom Support?", "هل تحتاج لدعم خاص؟")}</h4>
                        <button 
                          onClick={() => window.open(`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(t("Hello, I want to inquire about your special services.", "مرحباً، أريد الاستفسار عن خدماتكم المميزة."))}`, "_blank")}
                          className="w-full sm:w-auto bg-[var(--c-lime)] text-black px-6 md:px-8 py-2.5 md:py-3 border-2 md:border-4 border-black font-black uppercase text-[10px] md:text-sm shadow-[3px_3px_0px_white] md:shadow-[4px_4px_0px_white] hover:translate-y-[-2px] transition-all flex items-center justify-center gap-2"
                        >
                          <MessageCircle className="w-4 h-4 md:w-5 md:h-5" />
                          {t("Contact via WhatsApp", "تواصل عبر الواتساب")}
                        </button>
                     </div>
                  </div>
               </div>
            </div>
          )}

          {activeService && (
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in zoom-in duration-200">
               <div className="relative w-full max-w-sm bg-white border-8 border-black shadow-[15px_15px_0px_#000] p-8">
                  <button onClick={() => setActiveService(null)} className="absolute -top-6 -right-6 w-12 h-12 bg-white border-4 border-black flex items-center justify-center hover:bg-black hover:text-white transition-all shadow-[4px_4px_0px_#000]"><X className="w-6 h-6" /></button>
                  
                  <div className="flex flex-col items-center gap-6 text-center">
                     <div className="w-24 h-24 rounded-full border-4 border-black overflow-hidden shadow-[6px_6px_0px_var(--c-purple)]">
                        <img src={activeService.image} alt={activeService.name} className="w-full h-full object-cover" />
                     </div>
                     <div>
                        <h4 className="text-2xl font-black uppercase leading-tight mb-1">{activeService.name}</h4>
                        <p className="text-[10px] font-black uppercase text-black/40 tracking-widest">{activeService.sectionTitle}</p>
                     </div>

                     <div className="w-full space-y-4">
                        <button 
                          onClick={() => {
                            if (!isLoggedIn) { alert(lang === 'ar' ? 'يرجى تسجيل الدخول أولاً' : 'Please login first'); return; }
                            const orderId = addOrder({
                                userId: userData.id || userData.name,
                                userName: userData.name,
                                userContact: userData.contact,
                                gameId: activeService.name,
                                gameName: activeService.name,
                                packageName: "Direct Inquiry",
                                packagePrice: 0,
                                quantity: 1,
                                totalPrice: 0,
                                fields: { inquiry: "Started from folder window" },
                                paymentMethod: "Service Inquiry",
                                senderInfo: "N/A",
                                type: 'service'
                            });
                            setTimeout(() => {
                                addChatMessage(orderId, 'admin', lang === 'ar' ? `مرحباً! كيف يمكننا مساعدتك في ${activeService.name}؟` : `Hello! How can we help you with ${activeService.name}?`, 'quick_reply', {}, [
                                  lang === 'ar' ? "تخطي الأسئلة" : "Skip Questions",
                                  lang === 'ar' ? "تواصل واتساب" : "Contact WhatsApp"
                                ]);
                            }, 500);
                            setActiveChatOrderId(orderId);
                            setActiveService(null);
                            setShowServicesFolder(false);
                          }}
                          className="w-full bg-black text-white py-4 border-4 border-black font-black uppercase text-sm shadow-[6px_6px_0px_var(--c-purple)] hover:translate-y-[-2px] hover:shadow-[10px_10px_0px_var(--c-purple)] transition-all flex items-center justify-center gap-3"
                        >
                           <MessageSquare className="w-6 h-6 text-[var(--c-lime)]" />
                           {t("Chat with Admin", "تحدث مع المسؤول")}
                        </button>

                        <button 
                          onClick={() => {
                            window.open(`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(t("Hello, I am interested in " + activeService.name, "مرحباً، أنا مهتم بخدمة " + activeService.name))}`, "_blank");
                            setActiveService(null);
                          }}
                          className="w-full bg-[#25D366] text-black py-4 border-4 border-black font-black uppercase text-sm shadow-[6px_6px_0px_#000] hover:translate-y-[-2px] hover:shadow-[10px_10px_0px_#000] transition-all flex items-center justify-center gap-3"
                        >
                           <MessageCircle className="w-6 h-6" />
                           {t("Direct WhatsApp", "واتساب مباشر")}
                        </button>
                     </div>
                  </div>
               </div>
            </div>
          )}

          {activeChatOrderId && (
            <UserOrderChatModal 
              orderId={activeChatOrderId} 
              onClose={() => setActiveChatOrderId(null)} 
            />
          )}

          {filtered.length === 0 && (
            <div className="text-center py-20">
              <p className="text-4xl font-black uppercase mb-4">{t("No games found", "لم يتم إيجاد اللعبة")}</p>
              <p className="text-lg opacity-50">{t("Try a different search or category", "جرب بحث مختلف أو غيّر التصنيف")}</p>
            </div>
          )}
        </div>
      </div>

      {/* Scroll to Top Button */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className={`fixed bottom-6 ${lang === 'ar' ? 'left-6' : 'right-6'} z-[120] w-12 h-12 bg-white border-4 border-black flex items-center justify-center rounded-full shadow-[3px_3px_0px_#000] hover:bg-black hover:text-[var(--c-lime)] hover:shadow-[4px_4px_0px_var(--c-lime)] transition-all transform ${
          showScrollTop ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0 pointer-events-none"
        }`}
        style={{ direction: 'ltr' }}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-chevron-up"><path d="m18 15-6-6-6 6"/></svg>
      </button>

      {/* Verification Modal */}
      {orderCheck.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative w-full max-w-sm mx-auto animate-in fade-in zoom-in duration-300">
            <div className="absolute inset-0 bg-[var(--c-orange)] translate-x-3 translate-y-3 border-4 border-[var(--c-ink)]" />
            
            <div className="relative border-4 border-[var(--c-ink)] p-8 text-center flex flex-col items-center justify-center min-h-[250px]" style={{ backgroundColor: "var(--c-bg)" }}>
              {orderCheck.step === "checking" ? (
                <>
                  <Loader2 className="w-16 h-16 text-[var(--c-ink)] animate-spin mb-6" />
                  <h3 className="text-xl font-black uppercase mb-2 text-[var(--c-ink)]" style={{ direction: lang === "ar" ? "rtl" : "ltr" }}>
                    {t("Fetching Account Details...", "جاري جلب بيانات الحساب...")}
                  </h3>
                  <p className="text-sm font-bold opacity-70 text-[var(--c-ink)]" style={{ direction: lang === "ar" ? "rtl" : "ltr" }}>
                    {t("Please wait while we prepare your request for", "يرجى الانتظار بينما نجهز طلبك لـ")} <br/>
                    <span className="text-[var(--c-purple)] font-black text-lg">{orderCheck.game}</span>
                  </p>
                </>
              ) : (
                <>
                  <CheckCircle className="w-16 h-16 text-[var(--c-lime)] mb-6 animate-in zoom-in duration-300" />
                  <h3 className="text-xl font-black uppercase mb-2 text-[var(--c-ink)]" style={{ direction: lang === "ar" ? "rtl" : "ltr" }}>
                    {t("Account Fetched Successfully!", "تم استرجاع بيانات الحساب بنجاح!")}
                  </h3>
                  <p className="text-sm font-bold opacity-70 text-[var(--c-ink)]" style={{ direction: lang === "ar" ? "rtl" : "ltr" }}>
                    {t("Redirecting you to WhatsApp...", "جاري تحويلك للمحادثة...")}
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
