import React, { createContext, useContext, useState, useEffect } from "react";

export interface Banner {
  id: string;
  image: string;
  link: string;
  title?: string;
  position?: string;
}

interface BannersContextType {
  banners: Banner[];
  addBanner: (banner: Omit<Banner, 'id'>) => void;
  updateBanner: (id: string, banner: Partial<Banner>) => void;
  removeBanner: (id: string) => void;
}

const BannersContext = createContext<BannersContextType | undefined>(undefined);

const DEFAULT_BANNERS: Banner[] = [
  { 
    id: '1', 
    image: 'https://carry1st.com/_next/image?url=https%3A%2F%2Fcarry1st-cms-production.s3.eu-west-1.amazonaws.com%2FCall_of_Duty_Points_Banner_c923363622.png&w=3840&q=75', 
    link: '/monthly-store',
    title: 'المتجر الشهري'
  },
  { 
    id: '2', 
    image: 'https://carry1st.com/_next/image?url=https%3A%2F%2Fcarry1st-cms-production.s3.eu-west-1.amazonaws.com%2FFree_Fire_Diamonds_Banner_809c9f0c2e.png&w=3840&q=75', 
    link: '/games',
    title: 'عروض الألعاب'
  }
];

export function BannersProvider({ children }: { children: React.ReactNode }) {
  const [banners, setBanners] = useState<Banner[]>(() => {
    const saved = localStorage.getItem("al-lord-banners");
    return saved ? JSON.parse(saved) : DEFAULT_BANNERS;
  });

  useEffect(() => {
    localStorage.setItem("al-lord-banners", JSON.stringify(banners));
  }, [banners]);

  const addBanner = (banner: Omit<Banner, 'id'>) => {
    setBanners(prev => [...prev, { ...banner, id: Math.random().toString(36).substr(2, 9) }]);
  };

  const updateBanner = (id: string, updates: Partial<Banner>) => {
    setBanners(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b));
  };

  const removeBanner = (id: string) => {
    setBanners(prev => prev.filter(b => b.id !== id));
  };

  return (
    <BannersContext.Provider value={{ banners, addBanner, updateBanner, removeBanner }}>
      {children}
    </BannersContext.Provider>
  );
}

export function useBanners() {
  const context = useContext(BannersContext);
  if (!context) throw new Error("useBanners must be used within BannersProvider");
  return context;
}
