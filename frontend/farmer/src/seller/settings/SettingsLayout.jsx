import React from "react";
import { Link, useLocation, Outlet } from "react-router-dom";
import { 
  Store, 
  User, 
  CreditCard, 
  Bell, 
  Lock, 
  Wallet 
} from "lucide-react";

export default function SettingsLayout() {
  const location = useLocation();
  const currentPath = location.pathname;

  // Secondary Top Navigation Tabs mapped to /farmer-dashboard/settings/*
  const settingsTabs = [
    { name: "Store Profile", path: "/farmer-dashboard/settings/profile", icon: Store },
    { name: "Account", path: "/farmer-dashboard/settings/account", icon: User },
    { name: "Bank Details", path: "/farmer-dashboard/settings/bank", icon: CreditCard },
    { name: "Notification", path: "/farmer-dashboard/settings/notifications", icon: Bell },
    { name: "Password", path: "/farmer-dashboard/settings/password", icon: Lock },
    { name: "Payment Settings", path: "/farmer-dashboard/settings/payment", icon: Wallet },
  ];

  return (
    <div className="w-full space-y-6">
      {/* Settings Title Header */}
      <div className="space-y-1">
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Settings</h2>
        <p className="text-xs text-slate-400 font-semibold">
          Manage your store, profile, security, and account preferences.
        </p>
      </div>

      {/* Settings Horizontal Navigation Tabs */}
      <div className="border-b border-slate-200 flex gap-2 overflow-x-auto no-scrollbar scroll-smooth whitespace-nowrap">
        {settingsTabs.map((tab) => {
          const TabIcon = tab.icon;
          
          // Checks exact tab match or default fallback for /farmer-dashboard/settings
          const isTabActive = 
            currentPath === tab.path || 
            (tab.path === "/farmer-dashboard/settings/account" && currentPath === "/farmer-dashboard/settings");

          return (
            <Link
              key={tab.path}
              to={tab.path}
              className={`flex items-center gap-2 px-4 pb-3 text-xs font-bold transition-all relative top-px border-b-2 ${
                isTabActive
                  ? "border-emerald-600 text-emerald-600 font-black"
                  : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              <TabIcon size={15} />
              {tab.name}
            </Link>
          );
        })}
      </div>

      {/* Active Form Component Render Area */}
      <div className="w-full pt-2">
        <Outlet />
      </div>
    </div>
  );
}