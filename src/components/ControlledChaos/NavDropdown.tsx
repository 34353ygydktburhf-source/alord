import React, { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { Home, Gamepad2, User, ChevronDown, Menu, Info } from "lucide-react";
import { useLang } from "./LangContext";
import { StoreBioDialog } from "./StoreBioDialog";

export function NavDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [isBioOpen, setIsBioOpen] = useState(false);
  const { t, lang } = useLang();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const items = [
    { icon: Home, labelAr: "الرئيسية", labelEn: "Home", path: "/" },
    { icon: Gamepad2, labelAr: "الألعاب", labelEn: "Games", path: "/games" },
    { icon: User, labelAr: "الملف الشخصي", labelEn: "Profile", path: "/profile" },
  ];

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-center w-7 h-7 bg-white border-2 border-black shadow-[2px_2px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all rounded-sm"
      >
        <Menu className="w-3.5 h-3.5" />
      </button>

      {isOpen && (
        <div className={`absolute top-full mt-2 z-[200] w-44 bg-white border-4 border-black shadow-[6px_6px_0px_#000] animate-in slide-in-from-top-2 duration-200 ${lang === 'ar' ? 'right-0' : 'left-0'}`}>
          <div className="flex flex-col">
            {items.map((item, idx) => (
              <Link
                key={idx}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2.5 hover:bg-[var(--c-lime)] border-b-2 border-black transition-colors group`}
              >
                <item.icon className="w-4 h-4 group-hover:scale-110 transition-transform shrink-0" />
                <span className="font-bold uppercase text-xs">
                  {lang === 'ar' ? item.labelAr : item.labelEn}
                </span>
              </Link>
            ))}
            
          </div>
        </div>
      )}

      <StoreBioDialog isOpen={isBioOpen} onOpenChange={setIsBioOpen} />
    </div>
  );
}
