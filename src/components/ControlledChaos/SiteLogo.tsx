import React from "react";
import { Gamepad2 } from "lucide-react";
import { useSettings } from "./SettingsContext";

interface SiteLogoProps {
  className?: string;
  defaultClassName?: string;
}

export function SiteLogo({ className, defaultClassName }: SiteLogoProps) {
  const { settings } = useSettings();

  if (settings.siteLogo) {
    return (
      <img 
        src={settings.siteLogo} 
        alt="Site Logo" 
        className={`${className || "w-8 h-8"} object-contain`} 
      />
    );
  }

  return <Gamepad2 className={defaultClassName || className || "w-8 h-8 text-[var(--c-lime)]"} />;
}
