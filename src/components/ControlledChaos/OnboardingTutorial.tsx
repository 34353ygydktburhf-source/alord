import React, { useState, useEffect, useRef } from "react";
import gsap from "gsap";
import { 
  ArrowRight, CheckCircle, Heart, Zap, ShieldCheck, Diamond, Star, X, 
  Gamepad2, Users, Wallet, Trophy, Cpu, Activity, Terminal, Crosshair, 
  Layers, Lock, Unlock, RefreshCw, Radio, Binary, Info, BookOpen, 
  ShoppingBag, Shield, LayoutDashboard, History, Crown
} from "lucide-react";
import { useLang } from "./LangContext";
import { GemIcon } from "./GemIcon";
import { useNotifications } from "./NotificationContext";

function SwordAnimation({ onComplete }: { onComplete: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const swordRef = useRef<HTMLDivElement>(null);
  const rockRef = useRef<HTMLDivElement>(null);
  const particleContainerRef = useRef<HTMLDivElement>(null);
  const curtainTopRef = useRef<HTMLDivElement>(null);
  const curtainBottomRef = useRef<HTMLDivElement>(null);
  const { t } = useLang();

  const createSparks = (intensity: number, color: string = "#ccff00") => {
    if (!particleContainerRef.current) return;
    const count = Math.min(30, 8 * intensity); // Limit particles for performance
    for (let i = 0; i < count; i++) {
      const spark = document.createElement('div');
      spark.className = `absolute w-1 h-1 md:w-2 md:h-2 rounded-full z-[40] will-change-transform`;
      spark.style.backgroundColor = color;
      particleContainerRef.current.appendChild(spark);
      
      gsap.set(spark, { x: 0, y: 0 });
      gsap.to(spark, {
        x: gsap.utils.random(-250, 250),
        y: gsap.utils.random(-250, 250),
        opacity: 0,
        scale: 0,
        duration: gsap.utils.random(0.5, 1),
        ease: "power2.out",
        onComplete: () => spark.remove()
      });
    }
  };

  useEffect(() => {
    const tl = gsap.timeline({
      delay: 0.3,
      onComplete: () => {
        document.body.style.overflow = "auto";
        onComplete();
      }
    });

    // Step 1: Smooth Pull & Tension
    tl.to(swordRef.current, {
      y: -40,
      duration: 1.2,
      ease: "power2.inOut",
      onStart: () => createSparks(0.5)
    });

    tl.to([swordRef.current, rockRef.current], {
      x: "random(-1, 1)",
      y: "random(-0.5, 0.5)",
      duration: 0.06,
      repeat: 4,
      yoyo: true,
      ease: "sine.inOut"
    }, "-=0.2");

    // Step 2: Smooth Explosive Pull
    tl.to(swordRef.current, {
      y: -120,
      duration: 0.8,
      ease: "power3.inOut",
      onStart: () => createSparks(1.5)
    }, "+=0.1");

    tl.to(containerRef.current, {
      x: "random(-2, 2)",
      y: "random(-1, 1)",
      duration: 0.05,
      repeat: 6,
      yoyo: true,
      ease: "sine.inOut"
    }, "-=0.6");

    tl.to(rockRef.current, {
      y: 150,
      opacity: 0,
      scale: 0.8,
      rotate: 5,
      duration: 0.8,
      ease: "power2.inOut",
      onStart: () => createSparks(3, "#ccc") 
    }, "-=0.6");

    // Final Sequence: Tearing Effect
    tl.to(swordRef.current, {
      y: -1500,
      scale: 2,
      filter: "brightness(2) blur(8px)",
      duration: 1.2,
      ease: "power4.in",
      onStart: () => createSparks(10, "#ccff00")
    }, "-=0.2");

    // Curtain tearing apart
    tl.to(curtainTopRef.current, {
      y: "-100%",
      duration: 1.2,
      ease: "expo.inOut"
    }, "-=1.0");

    tl.to(curtainBottomRef.current, {
      y: "100%",
      duration: 1.2,
      ease: "expo.inOut"
    }, "-=1.2");

    // Hide the decorative boxes
    tl.to(".animate-drift", {
      opacity: 0,
      scale: 0.8,
      duration: 0.4,
      stagger: 0.1
    }, "-=1.0");

    return () => {
      tl.kill();
    };
  }, []);

  return (
    <div 
      ref={containerRef} 
      className="fixed inset-0 z-[10000] flex flex-col items-center justify-center overflow-hidden touch-none pointer-events-none"
    >
      <style>{`
        .grid-bg {
          background-size: 40px 40px;
          background-image: linear-gradient(to right, rgba(0,0,0,0.05) 1px, transparent 1px),
                            linear-gradient(to bottom, rgba(0,0,0,0.05) 1px, transparent 1px);
        }
        @keyframes drift {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-10px) rotate(1deg); }
        }
        .animate-drift { animation: drift 4s ease-in-out infinite; }
        .will-change-transform { will-change: transform; }
      `}</style>

      {/* Curtain Overlay - Tearing Apart Effect */}
      <div ref={curtainTopRef} className="absolute inset-x-0 top-0 h-1/2 bg-[#fcfaf2] z-0 border-b-2 border-black/5">
        <div className="absolute inset-0 grid-bg opacity-30"></div>
      </div>
      <div ref={curtainBottomRef} className="absolute inset-x-0 bottom-0 h-1/2 bg-[#fcfaf2] z-0 border-t-2 border-black/5">
        <div className="absolute inset-0 grid-bg opacity-30"></div>
      </div>
      
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-10 z-10">
         <div className="absolute top-20 right-[20%] text-4xl font-black">× × ×</div>
         <div className="absolute top-[40%] left-[10%] w-12 h-24 border-y-4 border-black flex flex-col justify-between">
            <div className="h-2 bg-orange-500 w-full"></div>
            <div className="h-2 bg-orange-500 w-full"></div>
            <div className="h-2 bg-orange-500 w-full"></div>
         </div>
      </div>

      {/* AL LORD Box (Top Left) */}
      <div className="absolute top-6 left-6 md:top-10 md:left-10 z-50 animate-drift">
         <div className="relative">
            <div className="absolute -top-4 md:-top-6 left-0 bg-[#ff4d00] p-1.5 md:p-2 border-2 border-black shadow-[2px_2px_0px_#000] md:shadow-[4px_4px_0px_#000]">
               <Crown className="w-4 h-4 md:w-6 md:h-6 text-black" />
            </div>
            <div className="bg-black text-[#ccff00] px-4 py-2 md:px-8 md:py-4 border-2 md:border-4 border-black shadow-[4px_4px_0px_#8a2be2] md:shadow-[8px_8px_0px_#8a2be2]">
               <h2 className="text-xl md:text-4xl font-black italic tracking-tighter leading-none">AL LORD</h2>
            </div>
         </div>
      </div>


      {/* ESTAED (Ready) Box (Middle Right) */}
      <div className="absolute right-6 top-[20%] md:top-1/2 md:-translate-y-1/2 z-50 animate-drift" style={{ animationDelay: '1s' }}>
         <div className="relative">
            <div className="bg-black absolute -inset-1 md:-inset-2 rotate-2"></div>
            <div className="bg-[#ff4d00] text-black px-6 py-3 md:px-12 md:py-6 border-2 md:border-4 border-black shadow-[4px_4px_0px_#000] md:shadow-[8px_8px_0px_#000] relative">
               <span className="text-xl md:text-4xl font-black uppercase tracking-tighter leading-none">
                  {t("READY", "استعد")}
               </span>
            </div>
         </div>
      </div>


      {/* GAME ON Box (Bottom Left) */}
      <div className="absolute bottom-6 left-6 md:bottom-10 md:left-10 z-50 animate-drift" style={{ animationDelay: '0.5s' }}>
         <div className="bg-[#8a2be2] text-white px-4 py-2 md:px-6 md:py-3 border-2 md:border-4 border-black shadow-[4px_4px_0px_#000] md:shadow-[6px_6px_0px_#000] flex items-center gap-2 md:gap-3">
            <span className="text-sm md:text-xl font-black uppercase italic leading-none">GAME ON</span>
            <Gamepad2 className="w-4 h-4 md:w-6 md:h-6" />
         </div>
      </div>


      {/* Main Stage */}
      <div className="relative flex flex-col items-center justify-center scale-[0.6] sm:scale-[0.8] md:scale-90 lg:scale-100 pt-32 md:pt-48 will-change-transform z-20">


         {/* Particle Container */}
         <div ref={particleContainerRef} className="absolute inset-0 pointer-events-none z-30"></div>

         {/* Rock Assembly */}
         <div ref={rockRef} className="relative z-20 mt-10 will-change-transform">
            <svg viewBox="0 0 500 300" className="w-[400px] h-[240px] filter drop-shadow-[20px_20px_0px_rgba(0,0,0,0.2)]">
               <path 
                  d="M100 280 L50 200 L80 100 L200 40 L350 60 L450 150 L420 280 Z" 
                  fill="#1a1a1a" 
                  stroke="black" 
                  strokeWidth="8" 
               />
               <path d="M80 100 L150 150 L100 280" stroke="white" strokeWidth="2" opacity="0.1" fill="none" />
               <path d="M200 40 L250 120 L350 60" stroke="white" strokeWidth="2" opacity="0.1" fill="none" />
               <ellipse cx="250" cy="285" rx="200" ry="15" fill="black" opacity="0.2" />
            </svg>
         </div>

         {/* Sword Assembly */}
         <div 
            ref={swordRef} 
            className="absolute bottom-[40px] z-10 flex flex-col items-center pointer-events-none will-change-transform"
         >
            {/* Pommel */}
            <div className="w-12 h-12 bg-black border-4 border-black rotate-45 flex items-center justify-center shadow-[4px_4px_0px_#ccff00]">
               <div className="w-4 h-4 bg-[#ccff00] rotate-45"></div>
            </div>

            {/* Handle */}
            <div className="w-6 h-24 bg-[#1a1a1a] border-x-4 border-black relative">
               <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_10px,rgba(255,255,255,0.05)_10px,rgba(255,255,255,0.05)_12px)]"></div>
            </div>

            {/* Guard */}
            <div className="w-40 h-8 bg-black border-4 border-black flex justify-between px-2 relative">
               <div className="w-6 h-full bg-[#ccff00] border-x-2 border-black"></div>
               <div className="w-10 h-10 bg-black absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-4 border-[#ccff00] rotate-45 flex items-center justify-center">
                  <div className="w-3 h-3 bg-[#ccff00] animate-pulse"></div>
               </div>
               <div className="w-6 h-full bg-[#ccff00] border-x-2 border-black"></div>
            </div>

            {/* Blade */}
            <div className="w-20 h-[380px] relative">
               {/* SVG Blade Outline with Pointed Tip */}
               <svg viewBox="0 0 80 380" className="w-full h-full absolute inset-0 drop-shadow-[0_0_10px_rgba(0,0,0,0.2)]">
                  <polygon points="4,0 76,0 76,330 40,376 4,330" fill="#1a1a1a" stroke="black" strokeWidth="8" strokeLinejoin="miter" />
               </svg>
               {/* Center Glow Line */}
               <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-[350px] bg-[#ccff00] shadow-[0_0_20px_#ccff00]" style={{ clipPath: 'polygon(0 0, 100% 0, 100% calc(100% - 20px), 50% 100%, 0 calc(100% - 20px))' }}></div>
               
               {/* Blade Inner Decorations */}
               <div className="absolute top-20 left-1/2 -translate-x-1/2 w-10 flex flex-col gap-10 opacity-20" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)' }}>
                  {[...Array(4)].map((_, i) => (
                     <div key={i} className="w-full h-10 border-2 border-[#ccff00] rotate-45"></div>
                  ))}
               </div>
               <div className="absolute inset-y-0 left-2 w-2 bg-white/5 h-[320px]"></div>
            </div>
         </div>
      </div>
    </div>
  );
}

export function OnboardingTutorial() {
  const [isVisible, setIsVisible] = useState(true);
  
  useEffect(() => {
    // Lock scroll on mount
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  if (!isVisible) return null;

  return <SwordAnimation onComplete={() => setIsVisible(false)} />;
}
