import React, { useEffect } from "react";
import { useLang } from "@/components/ControlledChaos/LangContext";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  GlobalStyles,
  Navbar,
  Hero,
  Marquee,
  Manifesto,
  ChaosServices,
  TeamScribbles,
  StickyWorks,
  RawStats,
  PaymentWallets,
  HomeCommunityTeaser,
  Footer,
  MonthlyStoreHomeSection,
} from "@/components/ControlledChaos";

export default function ControlledChaosPage() {
  const { lang } = useLang();
  const [showScrollTop, setShowScrollTop] = React.useState(false);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
  }, []);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on("scroll", (e: any) => {
      ScrollTrigger.update();
      
      const isModalOpen = 
        document.querySelector('.fixed.inset-0') !== null || 
        document.querySelector('.bg-black\\/60') !== null || 
        document.querySelector('.bg-black\\/80') !== null || 
        document.querySelector('[role="dialog"]') !== null || 
        document.querySelector('.slide-in-from-bottom-5') !== null || 
        document.body.style.overflow === 'hidden';

      if (e.scroll > window.innerHeight * 1.5 && !isModalOpen) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    });

    const rafCallback = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(rafCallback);
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.destroy();
      gsap.ticker.remove(rafCallback);
    };
  }, []);

  // Scroll detection is handled inside the Lenis useEffect above

  return (
    <>
      <GlobalStyles />
      <Navbar />
      <Hero />
      <StickyWorks />
      <RawStats />
      <ChaosServices />
      <MonthlyStoreHomeSection />
      <HomeCommunityTeaser />
      <TeamScribbles />
      <PaymentWallets />
      <Footer />

      {/* Scroll to Top Button */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className={`fixed ${lang === 'ar' ? 'left-14 md:left-20' : 'right-14 md:right-20'} bottom-[3.2rem] md:bottom-[4rem] z-[120] w-10 h-10 md:w-12 md:h-12 bg-white border-4 border-black flex items-center justify-center rounded-full shadow-[3px_3px_0px_#000] hover:bg-black hover:text-[var(--c-lime)] hover:shadow-[4px_4px_0px_var(--c-lime)] transition-all transform ${
          showScrollTop ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0 pointer-events-none"
        }`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="lucide lucide-chevron-up"
        >
          <path d="m18 15-6-6-6 6" />
        </svg>
      </button>
    </>
  );
}
