import React from 'react';
import { Package, Users, DollarSign, MessageSquare, TrendingUp, Activity } from 'lucide-react';

interface AdminOverviewProps {
  totalIncome: number;
  pendingOrdersCount: number;
  pendingComplaintsCount: number;
  totalUsers: number;
  recentOrders: any[];
  lang: string;
}

export const AdminOverview: React.FC<AdminOverviewProps> = ({
  totalIncome,
  pendingOrdersCount,
  pendingComplaintsCount,
  totalUsers,
  recentOrders,
  lang
}) => {
  const StatCard = ({ title, value, icon: Icon, colorClass }: any) => (
    <div className="bg-white border-4 border-black p-6 flex items-center justify-between shadow-[6px_6px_0px_#000] hover:-translate-y-1 hover:shadow-[8px_8px_0px_#000] transition-all">
      <div>
        <p className="text-xs font-black uppercase opacity-60 mb-2">{title}</p>
        <h3 className="text-3xl md:text-4xl font-black">{value}</h3>
      </div>
      <div className={`w-14 h-14 border-4 border-black flex items-center justify-center ${colorClass}`}>
        <Icon className="w-8 h-8 text-black" />
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Top Banner / Total Balance */}
      <div className="bg-[var(--c-orange)] border-8 border-black p-8 shadow-[12px_12px_0px_#000] relative overflow-hidden group">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <p className="text-black font-black tracking-widest uppercase opacity-70 mb-2">
              {lang === 'ar' ? 'إجمالي الأرباح' : 'Total Balance'}
            </p>
            <h2 className="text-5xl md:text-7xl font-black tracking-tighter drop-shadow-md">
              ${totalIncome.toFixed(2)}
            </h2>
          </div>
          <div className="flex gap-4">
            <button className="bg-black text-white px-6 py-3 font-black uppercase border-4 border-black hover:bg-white hover:text-black transition-colors shadow-[4px_4px_0px_rgba(255,255,255,0.5)]">
              {lang === 'ar' ? 'سحب الأرباح' : 'Withdraw'}
            </button>
            <button className="bg-white text-black px-6 py-3 font-black uppercase border-4 border-black hover:bg-[var(--c-lime)] transition-colors shadow-[4px_4px_0px_#000]">
              {lang === 'ar' ? 'إضافة مصاريف' : 'Add Expense'}
            </button>
          </div>
        </div>
        <TrendingUp className="absolute -bottom-10 -right-10 w-64 h-64 text-black opacity-10 group-hover:scale-110 transition-transform duration-700 pointer-events-none" />
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title={lang === 'ar' ? 'الطلبات المعلقة' : 'Pending Orders'} 
          value={pendingOrdersCount} 
          icon={Package} 
          colorClass="bg-[var(--c-lime)]" 
        />
        <StatCard 
          title={lang === 'ar' ? 'الشكاوى المفتوحة' : 'Open Complaints'} 
          value={pendingComplaintsCount} 
          icon={MessageSquare} 
          colorClass="bg-[#ff00ff]" 
        />
        <StatCard 
          title={lang === 'ar' ? 'إجمالي المستخدمين' : 'Total Users'} 
          value={totalUsers} 
          icon={Users} 
          colorClass="bg-[#00ffff]" 
        />
        <StatCard 
          title={lang === 'ar' ? 'معدل النشاط' : 'Activity Rate'} 
          value="98%" 
          icon={Activity} 
          colorClass="bg-[var(--c-purple)]" 
        />
      </div>

      {/* Recent Activities Section */}
      <div className="bg-white border-8 border-black shadow-[10px_10px_0px_#000] p-6">
        <div className="flex justify-between items-center mb-6 border-b-4 border-black pb-4">
          <h3 className="text-2xl font-black uppercase tracking-tight">
            {lang === 'ar' ? 'النشاط الأخير' : 'Recent Activities'}
          </h3>
          <button className="text-xs font-black uppercase bg-[var(--c-bg)] px-3 py-1 border-2 border-black hover:bg-[var(--c-lime)] transition-colors">
            {lang === 'ar' ? 'عرض الكل' : 'View All'}
          </button>
        </div>

        <div className="space-y-4">
          {recentOrders.length === 0 ? (
            <p className="text-center font-bold opacity-50 py-8">لا يوجد نشاط أخير</p>
          ) : (
            recentOrders.slice(0, 5).map((order) => (
              <div key={order.id} className="flex items-center justify-between p-4 border-4 border-black bg-[var(--c-bg)] hover:-translate-y-1 transition-transform">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-black text-white flex items-center justify-center border-2 border-black">
                    <Package className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-black uppercase">{order.gameName}</h4>
                    <p className="text-xs font-bold opacity-60">{order.userName} - {new Date(order.timestamp).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`inline-block px-3 py-1 text-[10px] font-black uppercase border-2 border-black ${
                    order.status === 'pending' ? 'bg-[var(--c-orange)] text-black' :
                    order.status === 'done' ? 'bg-[var(--c-lime)] text-black' :
                    order.status === 'rejected' ? 'bg-red-500 text-white' : 'bg-gray-200'
                  }`}>
                    {order.status}
                  </span>
                  <p className="font-black mt-1">${order.totalPrice}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};
