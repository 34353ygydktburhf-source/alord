import React from "react";
import { Info, X, Zap } from "lucide-react";
import { useLang } from "./LangContext";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";

const DEV_IMG = "https://i.pinimg.com/736x/e6/5a/66/e65a669a75d9911df9a10f59d2a3aafb.jpg";

interface StoreBioDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function StoreBioDialog({ isOpen, onOpenChange }: StoreBioDialogProps) {
  const { lang, t } = useLang();

  const features = [
    { icon: <Zap className="w-5 h-5" />, en: "Instant Game Top-Ups", ar: "شحن ألعاب فوري" },
    { icon: <Zap className="w-5 h-5" />, en: "Verified Accounts", ar: "حسابات موثقة" },
    { icon: <Zap className="w-5 h-5" />, en: "24/7 Fast Delivery", ar: "تسليم سريع 24/7" },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="fixed inset-0 translate-x-0 translate-y-0 left-0 top-0 w-full max-w-none h-full border-0 rounded-none bg-transparent z-[200] p-0 flex flex-col items-center justify-center overflow-hidden gap-0 duration-300">
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xl z-[-1]" />
        <div className="relative w-full max-w-5xl h-[85vh] flex flex-col bg-[var(--c-bg)] border-4 border-black shadow-[20px_20px_0px_rgba(0,0,0,0.4)]">
          <div className="sticky top-0 z-50 bg-black text-white p-6 flex justify-between items-center border-b-4 border-black">
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[var(--c-lime)] border-2 border-white flex items-center justify-center -rotate-6"><Info className="w-6 h-6 text-black" /></div>
                <DialogTitle className="text-xl font-black uppercase tracking-tighter italic">{t("STORE BIO", "نبذة المتجر")}</DialogTitle>
             </div>
             <DialogClose className="w-12 h-12 bg-red-600 border-2 border-white flex items-center justify-center hover:bg-white hover:text-black transition-all">
                <X className="w-6 h-6" />
             </DialogClose>
          </div>
          <div className="flex-1 overflow-y-auto p-8 md:p-12 scroll-smooth modal-scroll-area" data-lenis-prevent>
              {/* Developer Profile Section */}
              <div className="flex justify-center mb-20">
                <div className="relative group">
                  {/* Purple Offset Background */}
                  <div className="absolute inset-0 bg-[#b084ff] border-4 border-black translate-x-6 translate-y-6" />
                  
                  {/* Main Photo Container */}
                  <div className="relative w-80 h-80 md:w-96 md:h-96 border-4 border-black bg-white overflow-hidden">
                    <img src={DEV_IMG} alt="Abdullah" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                    
                    {/* Top Left 'Founder' Badge */}
                    <div className="absolute top-6 left-6 bg-black text-white px-4 py-1.5 border-2 border-black font-black text-sm uppercase tracking-tighter shadow-[4px_4px_0px_rgba(0,0,0,0.3)]">
                      {t("FOUNDER", "المؤسس")}
                    </div>

                    {/* Bottom Lime Bar */}
                    <div className="absolute bottom-0 left-0 right-0 h-8 bg-[#ccff00] border-t-4 border-black"></div>
                  </div>

                  {/* Bottom Right 'Name' Box */}
                  <div className="absolute -bottom-6 -right-6 md:-bottom-10 md:-right-10 bg-[#ff5e00] border-4 border-black p-6 md:p-8 shadow-[8px_8px_0px_#000] -rotate-3 hover:rotate-0 transition-transform">
                    <h3 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter font-marker text-white leading-none">
                      {t("ABDULLAH", "ABDULLAH")}
                    </h3>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-12 items-start">
                <div className="space-y-10">
                  <div className="space-y-4">
                    <h2 className="text-5xl md:text-7xl font-black uppercase leading-none tracking-tighter">
                      {t("WE FUEL", "افضل سعر وخدمه ")}<br />
                      <span className="text-[var(--c-orange)]">{t("YOUR GAME", "من اجل راحتك ")}</span>
                    </h2>
                    <p className="text-xl font-bold opacity-80">{t("Your ultimate hub for credits and elite gaming services.", "وجهتك الأولى لشحن الألعاب والخدمات المميزة.")}</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-2xl font-black uppercase border-l-8 border-[var(--c-orange)] pl-4">{t("OUR MISSION", "مهمتنا")}</h3>
                    <p className="text-sm font-bold opacity-70 leading-relaxed">
                      {t("At Al Lord Store, we strive to empower gamers across the region by providing seamless, secure, and lightning-fast digital asset deliveries. We believe that gaming should be about the experience, not the wait.", "في متجر اللورد، نسعى لتمكين اللاعبين في المنطقة من خلال توفير تسليم أصول رقمية سلس وآمن وبسرعة البرق. نحن نؤمن بأن الألعاب يجب أن تدور حول التجربة، وليس الانتظار.")}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <h3 className="text-2xl font-black uppercase border-l-8 border-[var(--c-purple)] pl-4 mb-2">{t("CORE VALUES", "قيمنا الأساسية")}</h3>
                    {features.map((item, i) => (
                      <div key={i} className="flex items-center gap-4 p-4 border-2 border-black bg-white shadow-[4px_4px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all">
                        <span className="text-[var(--c-purple)]">{item.icon}</span>
                        <span className="text-xs font-black uppercase">{t(item.en, item.ar)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                  <div className="bg-black text-white p-8 border-4 border-black shadow-[10px_10px_0px_var(--c-lime)] rotate-1">
                    <h3 className="text-2xl font-black uppercase mb-4 text-[var(--c-lime)]">{t("WHY AL LORD?", "لماذا اللورد؟")}</h3>
                    <div className="space-y-3">
                       {[
                         { tEn: "Elite Customer Support", tAr: "دعم عملاء نخبة" },
                         { tEn: "Official Licensing", tAr: "تراخيص رسمية" },
                         { tEn: "Global Community Support", tAr: "دعم المجتمع العالمي" }
                       ].map((v, i) => (
                         <div key={i} className="flex items-center gap-3">
                           <div className="w-2 h-2 bg-red-600 rounded-full" />
                           <span className="text-xs font-black uppercase">{t(v.tEn, v.tAr)}</span>
                         </div>
                       ))}
                    </div>
                </div>
              </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
