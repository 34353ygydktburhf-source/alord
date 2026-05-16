import React from "react";
import { useLang } from "./LangContext";
import { ShieldCheck, Zap } from "lucide-react";

// Custom Payment Icons as SVGs
const PaymentIcons = {
  MasterCard: () => (
    <svg viewBox="0 0 24 15" className="h-6 md:h-8 w-auto">
      <circle cx="7" cy="7.5" r="7" fill="#EB001B" />
      <circle cx="17" cy="7.5" r="7" fill="#F79E1B" opacity="0.8" />
    </svg>
  ),
  VodafoneCash: () => (
    <div className="flex items-center gap-1 font-black text-[10px] md:text-xs uppercase border-2 px-3 py-1.5 rounded-sm border-black/10 bg-white shadow-sm">
      <span className="text-[#E60000]">Vodafone</span>
      <span className="bg-[#E60000] text-white px-1">Cash</span>
    </div>
  ),
  InstaPay: () => (
    <div className="flex items-center gap-1 font-black text-[10px] md:text-xs uppercase border-2 px-3 py-1.5 rounded-sm border-black/10 bg-white shadow-sm">
      <span className="text-[#6A2B8D]">Insta</span>
      <span className="text-[#9B308D]">Pay</span>
    </div>
  )
};

export function PaymentWallets() {
  const { t, lang } = useLang();

  const payments = [
    { name: "Vodafone Cash", icon: <PaymentIcons.VodafoneCash /> },
    { name: "MasterCard", icon: <PaymentIcons.MasterCard /> },
    { name: "InstaPay", icon: <PaymentIcons.InstaPay /> },
  ];

  return (
    <section className="py-12 bg-[var(--c-ink)] text-white border-t-4 border-[var(--c-lime)]">
      <div className="max-w-4xl mx-auto px-6">
        <div className={`flex items-center gap-4 text-[10px] md:text-xs font-black uppercase mb-8 opacity-40 ${lang === 'ar' ? 'flex-row-reverse' : ''}`}>
          <ShieldCheck className="w-5 h-5 text-[var(--c-lime)]" />
          {t("Secure Payments", "طرق دفع آمنة")}
          <div className="flex-1 h-[1px] bg-white/10" />
        </div>
        
        <div className="flex flex-row flex-wrap justify-center items-center gap-8 md:gap-20 px-4">
          {payments.map((p, i) => (
            <div 
              key={i} 
              className="flex flex-col items-center justify-center gap-3 group transition-all"
            >
              <div className="h-12 md:h-16 flex items-center justify-center transform group-hover:scale-110 transition-transform invert brightness-200 opacity-60 group-hover:opacity-100">
                {p.icon}
              </div>
              <span className="text-[8px] md:text-[11px] font-black uppercase tracking-tight text-white/60">{p.name}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col md:flex-row justify-center items-center gap-6 mt-12">
          <div className="inline-flex items-center gap-3 px-5 py-3 bg-white border-4 border-black shadow-[6px_6px_0px_var(--c-purple)] rounded-sm relative">
            <div className="absolute -top-3 -right-3 w-8 h-8 bg-[var(--c-lime)] border-2 border-black flex items-center justify-center -rotate-12 shadow-sm">
              <Zap className="w-4 h-4 text-black animate-pulse" />
            </div>
            <p className="text-[10px] md:text-[13px] font-black uppercase tracking-wide text-black leading-tight text-center md:text-left">
              {t("All payment methods in the Arab world are available", "جميع طرق الدفع في الوطن العربي متاحة")}
            </p>
          </div>
          
          <button 
            onClick={() => window.dispatchEvent(new CustomEvent('open-faq', { detail: { topic: 'payment' } }))}
            className="bg-[var(--c-orange)] text-black px-6 py-3 border-4 border-black shadow-[6px_6px_0px_#000] text-[11px] md:text-[12px] font-black uppercase hover:translate-y-1 hover:shadow-none transition-all cursor-pointer active:translate-y-1.5"
          >
            {t("I didn't find my method", "لم أجد محفظتي")}
          </button>
        </div>
      </div>
    </section>
  );
}
