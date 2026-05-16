import React, { useEffect, useState, useRef } from "react";
import { useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useLang } from "./LangContext";

export function PageTransitionLoader() {
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [logo, setLogo] = useState<string | null>(null);
  const { lang } = useLang();
  const isInitialMount = useRef(true);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return; // Skip on first page load
    }

    // Determine the target logo based on the new path
    let targetLogo = null;
    if (location.pathname === "/games" || location.pathname === "/") {
      targetLogo = "/loader-smile.png";
    } else if (location.pathname.startsWith("/game/")) {
      targetLogo = "/loader-surprise.png";
    }

    if (targetLogo) {
      setLogo(targetLogo);
      setIsLoading(true);
      
      // Hide loader after 1.5 seconds
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [location.pathname]);

  return (
    <AnimatePresence>
      {isLoading && logo && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black/80 backdrop-blur-md"
          dir="ltr"
        >
          <div className="relative flex flex-col items-center">
            {/* Glowing Logo */}
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ 
                type: "spring",
                stiffness: 260,
                damping: 20,
                delay: 0.1 
              }}
              className="relative w-48 h-48 md:w-64 md:h-64 mb-6"
            >
              {/* Neon Glow Behind Logo */}
              <div className="absolute inset-0 bg-[var(--c-lime)] rounded-full blur-[40px] opacity-40 animate-pulse" />
              <div className="absolute inset-0 bg-[var(--c-purple)] rounded-full blur-[60px] opacity-30 animate-pulse delay-150" />
              
              <img 
                src={logo} 
                alt="Loading..." 
                className="relative z-10 w-full h-full object-contain drop-shadow-[0_0_15px_rgba(204,255,0,0.5)]"
              />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
