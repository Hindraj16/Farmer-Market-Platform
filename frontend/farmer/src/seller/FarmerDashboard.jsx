import React from "react";
import { 
  ShoppingBag, ClipboardList, Users, Package, Star, 
  Calendar, Wallet, ArrowRight
} from "lucide-react";

export default function Dashboard() {
  const metrics = [
    { title: "Total Sales", value: "₹48,750.00", growth: "+12.8%", subtext: "from last month", icon: ShoppingBag, color: "text-emerald-500 bg-emerald-50/60 border-emerald-100" },
    { title: "Total Orders", value: "128", growth: "+11.2%", subtext: "from last month", icon: ClipboardList, color: "text-blue-500 bg-blue-50/60 border-blue-100" },
    { title: "Total Customers", value: "96", growth: "+9.7%", subtext: "from last month", icon: Users, color: "text-purple-500 bg-purple-50/60 border-purple-100" },
    { title: "Products", value: "24", growth: "+4 new", subtext: "this month", icon: Package, color: "text-amber-500 bg-amber-50/60 border-amber-100" },
    { title: "Average Rating", value: "4.6", type: "rating", icon: Star, color: "text-rose-500 bg-rose-50/60 border-rose-100" }
  ];

  const orderStatuses = [
    { name: "Delivered", count: 52, percentage: "40.6%", color: "bg-emerald-400" },
    { name: "Processing", count: 30, percentage: "23.4%", color: "bg-blue-400" },
    { name: "Shipped", count: 22, percentage: "17.2%", color: "bg-amber-400" },
    { name: "Pending", count: 18, percentage: "14.1%", color: "bg-purple-400" },
    { name: "Cancelled", count: 6, percentage: "4.7%", color: "bg-rose-400" }
  ];

  const topProducts = [
    { name: "Fresh Organic Tomato", sold: "85 kg", revenue: "₹10,200.00", image: "https://images.unsplash.com/photo-1595855759920-86582396756a?w=80&q=80" },
    { name: "Farm Fresh Potato", sold: "75 kg", revenue: "₹7,500.00", image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=80&q=80" },
    { name: "Red Onion", sold: "60 kg", revenue: "₹3,000.00", image: "https://images.unsplash.com/photo-1508747703725-719777637510?w=80&q=80" },
    { name: "Yellow Banana (Local)", sold: "45 dozen", revenue: "₹2,700.00", image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=80&q=80" }
  ];

  const recentOrders = [
    { id: "#ORD-1001", customer: "Arun Kumar", amount: "₹1,245.00", status: "Delivered", styles: "bg-emerald-50 text-emerald-700" },
    { id: "#ORD-1002", customer: "Priya Sharma", amount: "₹980.00", status: "Processing", styles: "bg-blue-50 text-blue-700" },
    { id: "#ORD-1003", customer: "Suresh Reddy", amount: "₹1,560.00", status: "Shipped", styles: "bg-amber-50 text-amber-700" },
    { id: "#ORD-1004", customer: "Meena Patel", amount: "₹875.00", status: "Processing", styles: "bg-blue-50 text-blue-700" }
  ];

  return (
    <div className="space-y-8 max-w-[1440px] w-full mx-auto">
      
      {/* Header Greeting Row */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl lg:text-3.5xl font-black text-slate-900 tracking-tight">Welcome back, Ramesh Kumar! 👋</h2>
          <p className="text-sm text-slate-400 font-medium">Here's what's happening with your store today.</p>
        </div>
        <div className="bg-white border border-slate-200/60 px-4 py-2.5 rounded-xl flex items-center gap-2.5 shadow-2xs cursor-pointer text-xs font-bold text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all duration-200">
          <Calendar size={15} className="text-slate-400" />
          <span>01 May 2024 - 31 May 2024</span>
          <span className="text-[9px] text-slate-400 ml-1">▼</span>
        </div>
      </div>

      {/* METRIC CARDS ROW STRIP */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
        {metrics.map((item, idx) => {
          const IconComponent = item.icon;
          return (
            <div key={idx} className="bg-white border border-slate-100 rounded-[24px] p-6 flex flex-col justify-between shadow-[0_4px_20px_rgba(0,0,0,0.01)] relative overflow-hidden min-w-0">
              
              {/* Title and Icon Area */}
              <div className="flex items-start justify-between w-full mb-5">
                <span className="text-xs font-bold text-slate-400 tracking-wide uppercase">{item.title}</span>
                <div className={`p-2.5 rounded-2xl border ${item.color} shrink-0`}>
                  <IconComponent size={18} />
                </div>
              </div>
              
              {/* Values Area */}
              <div className="space-y-1">
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">{item.value}</h3>
                {item.type === "rating" ? (
                  <div className="flex flex-col gap-1 pt-1">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[...Array(5)].map((_, i) => <Star key={i} size={13} fill="currentColor" stroke="none" />)}
                    </div>
                  </div>
                ) : (
                  <p className="text-[11px] font-medium text-slate-400 pt-1 leading-normal">
                    <span className="text-emerald-500 font-extrabold mr-1">{item.growth}</span> {item.subtext}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

{/* Charts & Analytics Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        
        {/* Sales Overview Chart */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-5 sm:p-6 xl:col-span-2 flex flex-col justify-between shadow-xs min-w-0">
          <div className="flex justify-between items-center mb-6 gap-4">
            <h4 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider truncate">
              Sales Overview
            </h4>
            <select className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-500 outline-none cursor-pointer hover:bg-slate-100 transition shrink-0">
              <option>This Month</option>
            </select>
          </div>

          <div className="relative w-full pt-4 h-64 min-w-0">
            {/* Y-Axis Metrics */}
            <div className="absolute inset-y-0 left-0 flex flex-col justify-between text-[9px] sm:text-[10px] font-bold text-slate-300 pointer-events-none pb-8">
              <div>₹60K</div><div>₹50K</div><div>₹40K</div><div>₹30K</div><div>₹20K</div><div>₹10K</div><div>₹0</div>
            </div>
            {/* SVG Plot Wrapper */}
            <div className="w-full h-full pl-10 sm:pl-12 pb-8 relative">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 600 150" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.1" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {[0, 25, 50, 75, 100, 125].map((val) => (
                  <line key={val} x1="0" y1={val} x2="600" y2={val} stroke="#f1f5f9" strokeWidth="1" />
                ))}
                <path d="M 0 110 L 100 80 L 200 88 L 300 50 L 400 62 L 500 48 L 600 35 L 600 150 L 0 150 Z" fill="url(#salesGrad)" />
                <path d="M 0 110 L 100 80 L 200 88 L 300 50 L 400 62 L 500 48 L 600 35" fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" />
                {[
                  {x: 0, y: 110}, {x: 100, y: 80}, {x: 200, y: 88}, 
                  {x: 300, y: 50}, {x: 400, y: 62}, {x: 500, y: 48}
                ].map((pt, i) => (
                  <circle key={i} cx={pt.x} cy={pt.y} r="3.5" fill="#ffffff" stroke="#10b981" strokeWidth="2.5" />
                ))}
                <circle cx="600" cy="35" r="4.5" fill="#10b981" stroke="#ffffff" strokeWidth="2.5" />
              </svg>
              {/* Floating Dynamic Tooltip Badge */}
              <div className="absolute right-0 top-2 -mt-2 bg-slate-900 text-white rounded-xl px-2.5 py-1.5 text-center shadow-md z-10 text-[11px] sm:text-xs font-black">
                <p className="text-[8px] text-slate-400 font-medium uppercase tracking-wider mb-0.5">31 May 2024</p>
                ₹48,750.00
              </div>
            </div>
            {/* X-Axis Labels */}
            <div className="absolute bottom-0 left-0 right-0 pl-10 sm:pl-12 flex justify-between text-[9px] sm:text-[10px] font-bold text-slate-400">
              <span>01 May</span><span>06 May</span><span>11 May</span><span>16 May</span><span>21 May</span><span>26 May</span><span>31 May</span>
            </div>
          </div>
        </div>

        {/* Order Status Distribution Ring */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-5 sm:p-6 flex flex-col justify-between shadow-xs min-w-0">
          <h4 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider mb-4">
            Order Status
          </h4>
          
          <div className="flex flex-col sm:flex-row xl:flex-col items-center justify-center gap-6 flex-1 w-full my-auto">
            {/* SVG Circle graphic hook */}
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f1f5f9" strokeWidth="3.5" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10b981" strokeWidth="4" strokeDasharray="40.6 100" strokeDashoffset="0" strokeLinecap="round" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#3b82f6" strokeWidth="4" strokeDasharray="23.4 100" strokeDashoffset="-40.6" strokeLinecap="round" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f59e0b" strokeWidth="4" strokeDasharray="17.2 100" strokeDashoffset="-64" strokeLinecap="round" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#a855f7" strokeWidth="4" strokeDasharray="14.1 100" strokeDashoffset="-81.2" strokeLinecap="round" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#ef4444" strokeWidth="4" strokeDasharray="4.7 100" strokeDashoffset="-95.3" strokeLinecap="round" />
              </svg>
              <div className="absolute text-center">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Total</span>
                <span className="text-base sm:text-xl font-black text-slate-800 leading-none">128</span>
              </div>
            </div>

            {/* List Legends */}
            <div className="flex-1 xl:w-full space-y-2 w-full">
              {orderStatuses.map((status, index) => (
                <div key={index} className="flex items-center justify-between text-xs leading-tight">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${status.color}`}></span>
                    <span className="font-bold text-slate-500 truncate">{status.name}</span>
                  </div>
                  <span className="font-black text-slate-800 text-right shrink-0 ml-2 whitespace-nowrap">
                    {status.count}&nbsp;<span className="text-[10px] font-semibold text-slate-400">({status.percentage})</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button className="w-full mt-5 border border-slate-200 text-slate-600 font-bold py-3 rounded-xl text-xs transition flex items-center justify-center gap-2 hover:bg-slate-50 shadow-xs cursor-pointer shrink-0">
            <span>View All Orders</span>
            <ArrowRight size={13} className="text-slate-400" />
          </button>
        </div>

      </div>

      {/* Tables & Analytics Data Blocks Container */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
        
        {/* Top Products Module */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-5 sm:p-6 flex flex-col justify-between shadow-xs min-w-0">
          <div className="flex justify-between items-center mb-4 gap-4">
            <h4 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider truncate">
              Top Selling Products
            </h4>
            <button className="text-xs font-black text-emerald-600 hover:text-emerald-700 shrink-0">
              View All
            </button>
          </div>
          
          <div className="overflow-x-auto w-full -mx-2 px-2">
            <div className="min-w-[280px] divide-y divide-slate-100">
              <div className="flex text-[10px] font-black uppercase tracking-wider text-slate-400 pb-3">
                <div className="flex-1">Product</div>
                <div className="w-16 text-right">Sold</div>
                <div className="w-20 text-right">Revenue</div>
              </div>
              {topProducts.map((prod, i) => (
                <div key={i} className="flex items-center py-3 text-xs font-bold text-slate-700 gap-2">
                  <div className="flex-1 flex items-center gap-2 min-w-0">
                    <img src={prod.image} alt={prod.name} className="w-8 h-8 rounded-lg object-cover border border-slate-100 shrink-0" />
                    <span className="truncate">{prod.name}</span>
                  </div>
                  <div className="w-16 text-right text-slate-400 font-semibold shrink-0">{prod.sold}</div>
                  <div className="w-20 text-right text-slate-900 font-black shrink-0">{prod.revenue}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Orders Module */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-5 sm:p-6 flex flex-col justify-between shadow-xs min-w-0">
          <div className="flex justify-between items-center mb-4 gap-4">
            <h4 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider truncate">
              Recent Orders
            </h4>
            <button className="text-xs font-black text-emerald-600 hover:text-emerald-700 shrink-0">
              View All
            </button>
          </div>

          <div className="overflow-x-auto w-full -mx-2 px-2">
            <div className="min-w-[280px] divide-y divide-slate-100">
              <div className="flex text-[10px] font-black uppercase tracking-wider text-slate-400 pb-3">
                <div className="w-20">Order ID</div>
                <div className="flex-1 px-1">Customer</div>
                <div className="w-20 text-right">Status</div>
              </div>
              {recentOrders.map((ord, i) => (
                <div key={i} className="flex items-center py-3 text-xs font-bold text-slate-700 gap-2">
                  <div className="w-20 text-slate-400 shrink-0">{ord.id}</div>
                  <div className="flex-1 truncate px-1">{ord.customer}</div>
                  <div className="w-20 text-right shrink-0">
                    <span className={`text-[9px] px-2.5 py-1 rounded-lg font-black tracking-wide uppercase inline-block border ${ord.styles}`}>
                      {ord.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Earnings Balance Breakdown Summary */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-5 sm:p-6 flex flex-col justify-between shadow-xs min-w-0 md:col-span-2 xl:col-span-1">
          <h4 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider mb-5">
            Earnings Summary
          </h4>
          
          <div className="space-y-4 flex-1 justify-center flex flex-col min-w-0">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3 gap-2">
              <span className="text-xs font-bold text-slate-400 truncate">This Month</span>
              <span className="text-sm sm:text-base font-black text-emerald-600 shrink-0">₹48,750.00</span>
            </div>
            <div className="flex justify-between items-center border-b border-slate-100 pb-3 gap-2">
              <span className="text-xs font-bold text-slate-400 truncate">Last Month</span>
              <span className="text-sm sm:text-base font-black text-slate-800 shrink-0">₹43,220.00</span>
            </div>
            <div className="flex justify-between items-center border-b border-slate-100 pb-3 gap-2">
              <span className="text-xs font-bold text-slate-400 truncate">Total Earnings</span>
              <span className="text-sm sm:text-base font-black text-slate-800 shrink-0">₹1,25,430.00</span>
            </div>
            <div className="flex justify-between items-center pb-2 gap-2">
              <span className="text-xs font-bold text-slate-400 truncate">Available Balance</span>
              <span className="text-sm sm:text-base font-black text-emerald-600 shrink-0">₹8,230.50</span>
            </div>
          </div>

          <button className="w-full mt-5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-sm cursor-pointer group shrink-0">
            <Wallet size={15} className="group-hover:scale-110 transition duration-200" />
            <span>Withdraw Earnings</span>
          </button>
        </div>

      </div>

    </div>
  );
}