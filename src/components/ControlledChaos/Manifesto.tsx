import React from "react";
import { Star, Shield, Clock, CreditCard, Info, X } from "lucide-react";
import { DrawSVG } from "./DrawSVG";
import { useLang } from "./LangContext";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";

const DEV_IMG = "https://i.pinimg.com/736x/e6/5a/66/e65a669a75d9911df9a10f59d2a3aafb.jpg";

export function Manifesto() {
  const { t, lang } = useLang();

  const features = [
    { icon: <Star className="w-5 h-5" />, en: "Instant Game Top-Ups", ar: "شحن ألعاب فوري" },
    { icon: <Shield className="w-5 h-5" />, en: "Verified Accounts", ar: "حسابات موثقة" },
    { icon: <Clock className="w-5 h-5" />, en: "24/7 Fast Delivery", ar: "تسليم سريع 24/7" },
    { icon: <CreditCard className="w-5 h-5" />, en: "Secure Local Payments", ar: "دفع محلي آمن" },
  ];

  return (
    <section id="about" className="py-12 md:py-16 px-6 md:px-12 overflow-hidden bg-[var(--c-bg)]">
      <style>{`
        .modal-scroll-area::-webkit-scrollbar {
          width: 14px;
        }
        .modal-scroll-area::-webkit-scrollbar-track {
          background: #000;
        }
        .modal-scroll-area::-webkit-scrollbar-thumb {
          background: #ccff00;
          border: 4px solid #000;
        }
        .modal-scroll-area {
          scrollbar-width: auto;
          scrollbar-color: #ccff00 #000;
        }
      `}</style>

      <div className="max-w-6xl mx-auto flex flex-col items-center">
        <Dialog>
          <DialogTrigger asChild>
            <button 
              className="group relative flex items-center gap-2 bg-black text-[var(--c-lime)] px-5 py-2.5 border-4 border-black shadow-[5px_5px_0px_var(--c-lime)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
            >
              <Info className="w-4 h-4 md:w-5 md:h-5 group-hover:rotate-12 transition-transform" />
              <span className="text-xs md:text-base font-black uppercase tracking-tighter">
                {t("Store Bio", "اطّلع على النبذة")}
              </span>
            </button>
          </DialogTrigger>
          
          <DialogContent className="fixed inset-0 translate-x-0 translate-y-0 left-0 top-0 w-full max-w-none h-full border-0 rounded-none bg-transparent z-[200] p-0 flex flex-col items-center justify-center overflow-hidden gap-0 duration-300">
            {/* Blurred Backdrop */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-xl z-[-1]" />
            
            <DialogTitle className="sr-only">{t("Store Biography", "نبذة عن المتجر")}</DialogTitle>
            
            <div className="relative w-full max-w-6xl h-[95vh] md:h-[90vh] flex flex-col bg-[var(--c-bg)] border-8 border-black shadow-[30px_30px_0px_rgba(0,0,0,0.4)] animate-in fade-in zoom-in-95 duration-300">
              
              {/* Top Header for Modal */}
              <div className="sticky top-0 z-50 bg-black text-white p-4 md:p-6 flex justify-between items-center border-b-8 border-black">
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[var(--c-lime)] border-2 border-white flex items-center justify-center -rotate-6">
                       <Info className="w-6 h-6 text-black" />
                    </div>
                    <h3 className="text-xl md:text-3xl font-black uppercase tracking-tighter italic">{t("OFFICIAL BIO", "النبذة الرسمية")}</h3>
                 </div>
                 <DialogClose className="w-10 h-10 md:w-14 md:h-14 bg-red-600 border-4 border-white flex items-center justify-center hover:bg-white hover:text-black transition-all shadow-[4px_4px_0px_rgba(255,255,255,0.2)]">
                    <X className="w-6 h-6 md:w-8 md:h-8" />
                 </DialogClose>
              </div>

              {/* Scrollable Body */}
              <div 
                className="flex-1 overflow-y-auto p-8 md:p-16 lg:p-24 scroll-smooth modal-scroll-area"
                data-lenis-prevent
              >
                <div className="grid md:grid-cols-2 gap-16 lg:gap-24 items-center">
                  
                  {/* Brand Identity */}
                  <div className="order-2 md:order-1 space-y-8">
                    <div>
                      <div className="inline-block bg-[var(--c-lime)] border-2 border-black px-4 py-1 text-xs md:text-sm font-black uppercase tracking-tighter mb-6 -rotate-2">
                        {t("Since 2024", "منذ 2024")}
                      </div>
                      
                      <h2 className="text-5xl md:text-8xl font-black uppercase leading-[0.85] mb-8 tracking-tighter">
                        {t("WE FUEL", "افضل سعر وخدمه ")}<br />
                        <span className="relative inline-block">
                          <span className="relative z-10 text-[var(--c-orange)]">{t("YOUR GAME", "من اجل راحتك ")}</span>
                          <DrawSVG
                            path="M5,35 Q50,5 95,35"
                            className="absolute -bottom-2 inset-x-0 w-full h-8 text-[var(--c-ink)]"
                          />
                        </span>
                      </h2>

                      <p className="text-xl md:text-3xl font-bold leading-tight mb-10 max-w-xl opacity-90">
                        {t(
                          "Your ultimate hub for credits, accounts, and elite gaming services. Fast. Secure. Professional.",
                          "وجهتك الأولى لشحن الألعابك،وشراء الحسابات المميزة، وخدمات النخبة. سرعة. أمان. احترافية."
                        )}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {features.map((item, i) => (
                          <div key={i} className="flex items-center gap-4 p-4 border-4 border-black bg-white shadow-[6px_6px_0px_#000] hover:translate-y-[-4px] transition-all">
                            <span className="text-[var(--c-purple)]">{item.icon}</span>
                            <span className="text-xs md:text-sm font-black uppercase tracking-tight">{t(item.en, item.ar)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Founder Info */}
                  <div className="order-1 md:order-2 flex flex-col items-center md:items-start text-center md:text-left">
                    <div className="relative mb-12 group shrink-0">
                      {/* Artistic Layers */}
                      <div className="absolute inset-0 bg-[var(--c-purple)] border-4 border-black translate-x-6 translate-y-6 group-hover:translate-x-4 group-hover:translate-y-4 transition-transform" />
                      <div className="absolute inset-x-0 -bottom-6 bg-[var(--c-lime)] border-4 border-black h-12 -rotate-2" />
                      
                      <div className="relative w-56 h-56 md:w-80 md:h-80 border-4 border-black grayscale hover:grayscale-0 transition-all duration-700 overflow-hidden bg-white shadow-[10px_10px_0px_rgba(0,0,0,0.1)]">
                        <img src={DEV_IMG} alt="Abdullah" className="w-full h-full object-cover scale-110 group-hover:scale-100 transition-transform duration-700" />
                        
                        <div className="absolute top-4 left-4 bg-black text-white px-3 py-1.5 font-black text-[10px] tracking-widest uppercase">
                          {t("FOUNDER", "المؤسس")}
                        </div>
                      </div>

                      <div className="absolute -bottom-8 -right-8 md:-right-12 bg-[var(--c-orange)] text-white px-6 py-4 border-4 border-black rotate-6 shadow-[8px_8px_0px_#000]">
                         <span className="font-marker text-2xl md:text-4xl">{t(" Abdullah ", "Abdullah")}</span>
                      </div>
                    </div>

                    <div className="max-w-md pt-6 space-y-6">
                      <h3 className="text-2xl md:text-4xl font-black uppercase text-[var(--c-ink)] leading-none">
                        {t("Gamer First. Developer Second.", "من افضل خدمات الوطن العربي ")}
                      </h3>
                      <p className="text-sm md:text-lg font-bold leading-relaxed opacity-80 italic">
                        {t(
                          "I built AL LORD STORE with one mission: to create a seamless, reliable platform where every gamer gets what they need, instantly.",
                          "قمت بتمكين متجر AL LORD بمهمة واحدة: خلق منصة موثوقة وسهلة يحصل فيها كل لاعب على ما يحتاجه فوراً."
                        )}
                      </p>
                      
                      <div className={`flex flex-wrap gap-3 ${lang === 'ar' ? 'justify-end md:justify-start' : 'justify-start'}`}>
                        {["Frontend DEV", "Entrepreneur", "Hardcore Gamer", "UI Specialist"].map((label, idx) => (
                          <span key={idx} className="bg-black text-[var(--c-lime)] px-4 py-2 text-[10px] md:text-xs font-black uppercase border-2 border-black shadow-[4px_4px_0px_rgba(0,0,0,0.1)]">
                            {label}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Bottom Footer for Modal */}
              <div className="p-4 md:p-8 bg-black text-center shrink-0 border-t-8 border-black">
                 <p className="text-[10px] md:text-xs font-black uppercase text-[var(--c-lime)] tracking-[0.6em] animate-pulse">AL LORD STORE • OFFICIAL BRAND IDENTITY • 2026</p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
}