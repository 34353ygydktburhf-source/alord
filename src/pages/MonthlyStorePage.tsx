import React, { useState, useEffect, useRef } from "react";
import { useMonthlyStore } from "@/components/ControlledChaos/MonthlyStoreContext";
import { useLang } from "@/components/ControlledChaos/LangContext";
import { useGames } from "@/components/ControlledChaos/GamesContext";
import { GlobalStyles } from "@/components/ControlledChaos/GlobalStyles";
import { 
  Flame, Trophy, Timer, ArrowLeft, RotateCcw, CheckCircle, 
  AlertTriangle, Lock, Sparkles, ShoppingBag, Gem, Info
} from "lucide-react";
import gsap from "gsap";
import { Link, useNavigate } from "react-router-dom";
import { GemIcon } from "@/components/ControlledChaos/GemIcon";
import { NavDropdown } from "@/components/ControlledChaos/NavDropdown";

export default function MonthlyStorePage() {
  const { 
    status, discount, activeGames, timeLeft, spin, confirmDiscount, selectGame, selectedGameId, burnChance, closeStore 
  } = useMonthlyStore();
  const { t, lang } = useLang();
  const { games } = useGames();
  const navigate = useNavigate();
  const isRtl = lang === 'ar';
  
  const [showExitWarning, setShowExitWarning] = useState(false);
  const [exitCountdown, setExitCountdown] = useState(10);
  const exitTimerRef = useRef<any>(null);

  const spinnerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Format time left
  const formatTime = (seconds: number) => {
    const d = Math.floor(seconds / (24 * 3600));
    const h = Math.floor((seconds % (24 * 3600)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${d}d ${h}m ${s}s`;
  };

  useEffect(() => {
    if (status === 'spinning' && discount !== null) {
      const counter = { val: 0 };
      gsap.to(counter, {
        val: discount,
        duration: 3,
        ease: "power2.inOut",
        onUpdate: () => {
          if (spinnerRef.current) {
            const display = spinnerRef.current.querySelector(".discount-value");
            if (display) display.textContent = Math.floor(counter.val).toString();
          }
        }
      });
    }
  }, [status, discount]);

  const handleExitAttempt = (e: React.MouseEvent | any) => {
    if (status === 'spinning' || status === 'idle' || (status === 'confirmed' && !selectedGameId)) {
      e.preventDefault();
      setShowExitWarning(true);
      setExitCountdown(10);
      exitTimerRef.current = setInterval(() => {
        setExitCountdown(prev => {
          if (prev <= 1) {
            clearInterval(exitTimerRef.current);
            burnChance();
            navigate("/");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      navigate("/");
    }
  };

  const cancelExit = () => {
    setShowExitWarning(false);
    clearInterval(exitTimerRef.current);
  };

  const selectedGamesData = games.filter(g => activeGames.includes(g.id));

  return (
    <div className="min-h-screen bg-[#fffbf0] text-black selection:bg-purple-200 overflow-x-hidden relative">
      <GlobalStyles />
      <style>{`
        .celebratory-card {
          background: white;
          border: 4px solid black;
          box-shadow: 10px 10px 0px #b084ff;
          transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
        }
        .celebratory-card:hover {
          transform: translate(-4px, -4px);
          box-shadow: 14px 14px 0px #ff5e00;
        }
        .bg-grid-light { 
          background-image: radial-gradient(rgba(0,0,0,0.05) 1px, transparent 1px); 
          background-size: 30px 30px; 
        }
        @keyframes confetti-fall {
          0% { transform: translateY(-100vh) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }
        .confetti {
          position: absolute; width: 10px; height: 10px;
          animation: confetti-fall 4s linear infinite;
        }
      `}</style>

      {/* Confetti Overlay (only when confirmed) */}
      {(status === 'confirmed' || selectedGameId) && (
        <div className="fixed inset-0 pointer-events-none z-[50] overflow-hidden">
           {[...Array(30)].map((_, i) => (
             <div 
               key={i} 
               className="confetti" 
               style={{ 
                 left: `${Math.random() * 100}%`, 
                 backgroundColor: ['#ff5e00', '#b084ff', '#ccff00', '#000'][Math.floor(Math.random()*4)],
                 animationDelay: `${Math.random() * 4}s`,
                 animationDuration: `${3 + Math.random() * 2}s`
               }} 
             />
           ))}
        </div>
      )}

      {/* Exit Warning Overlay */}
      {showExitWarning && (
        <div className="fixed inset-0 z-[1000] bg-black/40 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="bg-white border-8 border-black p-8 md:p-12 max-w-2xl w-full shadow-[20px_20px_0px_#ff5e00] text-center relative">
             <AlertTriangle className="w-20 h-20 text-red-500 mx-auto mb-6 animate-bounce" />
             <h2 className="text-4xl md:text-6xl font-black uppercase mb-4 tracking-tighter">
                {t("STAY WITH US!", "ابقَ معنا!")}
             </h2>
             <p className="text-xl md:text-2xl font-bold mb-8 opacity-70">
                {t("If you leave now without picking a game, you'll miss this month's special luck!", "لو غادرت الآن دون اختيار اللعبة، ستفقد حظك المميز لهذا الشهر!")}
             </p>
             
             <div className="text-6xl font-black mb-12 text-[#ff5e00] font-mono">
                00:{exitCountdown < 10 ? `0${exitCountdown}` : exitCountdown}
             </div>

             <div className="flex flex-col md:flex-row gap-4">
                <button 
                  onClick={cancelExit}
                  className="flex-1 bg-black text-white font-black uppercase py-4 text-xl border-4 border-black shadow-[6px_6px_0px_#b084ff] hover:-translate-y-1 transition-transform"
                >
                  {t("I'M STAYING!", "سأبقى!")}
                </button>
             </div>
          </div>
        </div>
      )}

      {/* Header HUD */}
      <div className="sticky top-0 z-[100] bg-white/80 backdrop-blur-md border-b-4 border-black px-6 py-4 flex justify-between items-center">
         <div className="flex items-center gap-4">
            <button onClick={handleExitAttempt} className="p-2 border-4 border-black hover:bg-black hover:text-white transition-all shadow-[4px_4px_0px_#000] active:translate-y-1 active:shadow-none">
               <ArrowLeft className={`w-6 h-6 ${isRtl ? 'rotate-180' : ''}`} />
            </button>
            <NavDropdown />
            <div className="hidden md:block">
               <h1 className="text-xl font-black uppercase tracking-tight">{t("LUCKY REWARDS", "مكافآت الحظ")}</h1>
               <div className="flex items-center gap-2 text-[10px] text-purple-600 font-bold">
                  <Timer className="w-3 h-3" />
                  <span>{formatTime(timeLeft)} {t("LEFT", "متبقي")}</span>
               </div>
            </div>
         </div>

         <div className="flex items-center gap-3 md:gap-6">
            <div className="flex items-center gap-2 bg-black text-white px-4 py-1.5 border-2 border-black shadow-[4px_4px_0px_#ccff00]">
               <Trophy className="w-4 h-4 text-[#ccff00]" />
               <span className="text-xs font-black uppercase tracking-widest">LEGENDARY</span>
            </div>
         </div>
      </div>

      <div className="relative pt-12 pb-32 px-6 bg-grid-light">
         {/* Hero Section */}
         {/* Main Content Area */}
         <div className="max-w-7xl mx-auto flex justify-center min-h-[60vh] items-center">
            
            {/* Phase 1: Spinner */}
            {(status === 'idle' || status === 'spinning') && (
              <div className="w-full max-w-2xl flex flex-col items-center animate-in fade-in zoom-in duration-500">
                 <div className="relative w-80 h-80 md:w-[450px] md:h-[450px] flex items-center justify-center">
                    {/* Digital Counter Box */}
                    <div 
                      ref={spinnerRef}
                      className="relative z-10 w-full aspect-square bg-white border-[10px] border-black shadow-[20px_20px_0px_#b084ff] flex flex-col items-center justify-center overflow-hidden"
                    >
                       <div className="absolute top-4 left-4 right-4 flex justify-between">
                          <div className="w-3 h-3 bg-[#ff5e00] border-2 border-black"></div>
                          <div className="flex gap-1">
                             <div className="w-4 h-1 bg-black"></div>
                             <div className="w-4 h-1 bg-black/20"></div>
                          </div>
                       </div>

                       <div className="text-center">
                          {status === 'idle' ? (
                             <div className="space-y-4 px-10">
                                <Sparkles className="w-16 h-16 text-[#ff5e00] mx-auto animate-pulse" />
                                <h3 className="text-4xl font-black uppercase leading-none">{t("TEST YOUR LUCK", "اختبر حظك")}</h3>
                                <p className="text-[10px] font-bold uppercase opacity-50">{t("Spin to unlock your exclusive monthly reward", "أدر العداد لفتح مكافأتك الشهرية الحصرية")}</p>
                             </div>
                          ) : (
                             <div className="relative">
                                <div className="text-[130px] md:text-[200px] font-black text-black leading-none tracking-tighter tabular-nums">
                                   <span className="discount-value">{discount || '00'}</span><span className="text-4xl md:text-6xl text-purple-600">%</span>
                                </div>
                                <div className="mt-4 flex items-center justify-center gap-2">
                                   <div className="h-1 bg-black w-8"></div>
                                   <span className="text-[10px] font-black uppercase tracking-widest">{t("LUCKY RATIO", "نسبة الحظ")}</span>
                                   <div className="h-1 bg-black w-8"></div>
                                </div>
                             </div>
                          )}
                       </div>
                    </div>
                 </div>

                 <div className="mt-12 w-full max-w-sm space-y-6">
                    {status === 'idle' && (
                      <button 
                        onClick={spin}
                        className="w-full bg-black text-white font-black uppercase py-6 text-3xl border-4 border-black shadow-[8px_8px_0px_#ccff00] hover:-translate-y-1 hover:shadow-[12px_12px_0px_#ccff00] transition-all flex items-center justify-center gap-4"
                      >
                        {t("SPIN NOW", "أدر الآن")}
                        <RotateCcw className="w-8 h-8 animate-spin-slow" />
                      </button>
                    )}

                    {status === 'spinning' && !discount && (
                      <div className="w-full bg-[#ccff00] text-black font-black uppercase py-6 text-3xl border-4 border-black text-center shadow-[8px_8px_0px_black] animate-pulse">
                        {t("ROLLING...", "جاري السحب...")}
                      </div>
                    )}
                    
                    {status === 'spinning' && discount && (
                      <button 
                        onClick={confirmDiscount}
                        className="w-full bg-[#ff5e00] text-white px-10 py-6 font-black uppercase text-2xl border-4 border-black shadow-[8px_8px_0px_black] hover:-translate-y-1 transition-all animate-in fade-in slide-in-from-bottom-4"
                      >
                        {t("ACCEPT THIS LUCK!", "اقبل هذا الحظ!")}
                      </button>
                    )}
                 </div>
              </div>
            )}

            {/* Phase 2: Games Selection */}
            {status === 'confirmed' && (
              <div className="w-full animate-in fade-in slide-in-from-bottom-8 duration-500">
                 <div className="mb-10 border-b-4 border-black pb-6 text-center md:text-left flex flex-col md:flex-row md:justify-between md:items-end">
                    <div>
                      <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                         <ShoppingBag className="w-6 h-6 text-purple-600" />
                         <span className="text-sm font-black uppercase tracking-widest text-purple-600">{t("LUCKY PICKS", "اختيارات الحظ")}</span>
                      </div>
                      <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tight">{t("STORE OFFERS", "عروض المتجر")}</h2>
                    </div>
                    
                    {!selectedGameId && (
                      <div className="mt-4 md:mt-0 bg-[#ccff00] text-black px-6 py-3 font-black text-xl border-4 border-black shadow-[4px_4px_0px_black] inline-block -rotate-2">
                        {t("PICK A GAME TO APPLY", "اختر لعبة لتطبيق الخصم")} -{discount}%
                      </div>
                    )}
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {selectedGamesData.map((game) => {
                      const isSelected = selectedGameId === game.id;
                      const canSelect = !selectedGameId;
                      
                      return (
                        <div key={game.id} className={`celebratory-card p-6 relative group overflow-hidden ${isSelected ? 'ring-8 ring-purple-600' : ''}`}>
                           <div className="flex justify-between items-start mb-6">
                              <div className="w-20 h-20 bg-gray-100 border-4 border-black shadow-[4px_4px_0px_black] overflow-hidden">
                                 <img src={game.image} className="w-full h-full object-cover grayscale-0 group-hover:scale-110 transition-transform" alt={game.name} />
                              </div>
                              {(isSelected || canSelect) && (
                                 <div className="bg-[#ccff00] text-black px-4 py-2 font-black text-sm border-2 border-black rotate-3">
                                    -{discount}% OFF
                                 </div>
                              )}
                           </div>

                           <h3 className="text-2xl font-black uppercase leading-tight mb-2">{lang === 'ar' ? game.nameAr : game.name}</h3>
                           <p className="text-xs font-bold opacity-60 mb-6 line-clamp-2">{lang === 'ar' ? game.descAr : game.desc}</p>

                           {isSelected ? (
                              <Link 
                                to={`/game/${game.id}`}
                                className="w-full bg-purple-600 text-white px-6 py-4 font-black uppercase text-sm hover:bg-black transition-colors flex items-center justify-center gap-2"
                              >
                                 {t("BUY NOW", "اشتري الآن")}
                                 <Gem className="w-4 h-4 text-[#ccff00]" />
                              </Link>
                           ) : canSelect ? (
                              <button 
                                onClick={() => selectGame(game.id)}
                                className="w-full bg-black text-white px-6 py-4 font-black uppercase text-sm hover:bg-[#ff5e00] transition-colors flex items-center justify-center gap-2"
                              >
                                 {t("APPLY TO THIS GAME", "تطبيق على هذه اللعبة")}
                                 <CheckCircle className="w-4 h-4" />
                              </button>
                           ) : (
                              <div className="w-full bg-gray-100 text-black/20 px-6 py-4 font-black uppercase text-sm border-2 border-dashed border-black/10 flex items-center justify-center gap-2">
                                 {t("NOT SELECTED", "غير مختارة")}
                              </div>
                           )}
                        </div>
                      );
                    })}
                 </div>
              </div>
            )}
         </div>
      </div>
    </div>
  );
}
