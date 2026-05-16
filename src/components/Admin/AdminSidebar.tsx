import React from 'react';
import { 
  Package, LayoutGrid, Gamepad2, Users, DollarSign, MessageSquare, 
  Settings, Image, Star, PlusCircle, LogOut, FileText 
} from 'lucide-react';

interface AdminSidebarProps {
  activeTab: string;
  setActiveTab: (tab: any) => void;
  pendingOrdersCount: number;
  pendingPostsCount: number;
  pendingComplaintsCount: number;
  onLogout: () => void;
  lang: string;
}

const TABS = [
  { id: 'overview', icon: LayoutGrid, label: 'Overview', labelAr: 'نظرة عامة' },
  { id: 'orders', icon: Package, label: 'Orders', labelAr: 'الطلبات', badgeKey: 'pendingOrdersCount' },
  { id: 'games', icon: Gamepad2, label: 'Games', labelAr: 'الألعاب' },
  { id: 'content', icon: FileText, label: 'Content', labelAr: 'المحتوى' },
  { id: 'complaints', icon: MessageSquare, label: 'Support', labelAr: 'الدعم', badgeKey: 'pendingComplaintsCount' },
  { id: 'users', icon: Users, label: 'Users', labelAr: 'المستخدمين' },
  { id: 'finance', icon: DollarSign, label: 'Finance', labelAr: 'المالية' },
  { id: 'coupons', icon: Star, label: 'Coupons', labelAr: 'الكوبونات' },
  { id: 'monthly', icon: Star, label: 'Monthly Store', labelAr: 'المتجر الشهري' },
  { id: 'banners', icon: Image, label: 'Banners', labelAr: 'البنرات' },
  { id: 'gems', icon: PlusCircle, label: 'Gems', labelAr: 'الجواهر' },
  { id: 'settings', icon: Settings, label: 'Settings', labelAr: 'الإعدادات' },
];

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  setActiveTab,
  pendingOrdersCount,
  pendingPostsCount,
  pendingComplaintsCount,
  onLogout,
  lang
}) => {
  const getBadgeValue = (key?: string) => {
    if (key === 'pendingOrdersCount') return pendingOrdersCount;
    if (key === 'pendingPostsCount') return pendingPostsCount;
    if (key === 'pendingComplaintsCount') return pendingComplaintsCount;
    return 0;
  };

  return (
    <aside className="w-full md:w-64 bg-white border-r-8 border-black flex flex-col h-auto md:h-screen sticky top-0 z-40 overflow-y-auto">
      <div className="p-6 border-b-8 border-black bg-[var(--c-orange)] text-black flex items-center justify-between md:justify-center">
        <h1 className="font-black text-2xl uppercase tracking-tighter">AL LORD</h1>
        {/* Mobile menu trigger could go here if needed, but we'll use horizontal scroll for mobile */}
      </div>

      <div className="flex flex-row md:flex-col overflow-x-auto md:overflow-visible p-2 md:p-4 gap-2 flex-1">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const badge = getBadgeValue(tab.badgeKey);
          
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`
                flex items-center gap-3 px-4 py-3 md:py-4 font-black uppercase text-[10px] md:text-sm border-4 border-black transition-all relative group flex-shrink-0 md:flex-shrink
                ${isActive 
                  ? 'bg-[var(--c-lime)] text-black shadow-[4px_4px_0px_#000] -translate-y-1 md:-translate-y-0 md:translate-x-1' 
                  : 'bg-white hover:bg-black/5 hover:-translate-y-1'
                }
              `}
            >
              <tab.icon className={`w-5 h-5 ${isActive ? 'animate-bounce' : 'group-hover:scale-110'} transition-transform`} />
              <span className="whitespace-nowrap hidden md:inline-block">
                {lang === 'ar' ? tab.labelAr : tab.label}
              </span>
              
              {badge > 0 && (
                <span className="absolute -top-2 -right-2 md:top-auto md:bottom-auto md:right-2 bg-red-600 text-white text-[10px] px-2 py-0.5 border-2 border-black animate-pulse z-10 font-black shadow-sm">
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="p-4 border-t-8 border-black mt-auto hidden md:block">
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 bg-red-500 text-white font-black uppercase border-4 border-black px-4 py-3 hover:bg-red-600 hover:-translate-y-1 transition-all shadow-[4px_4px_0px_#000]"
        >
          <LogOut className="w-5 h-5" />
          <span>{lang === 'ar' ? 'تسجيل الخروج' : 'Logout'}</span>
        </button>
      </div>
    </aside>
  );
};
