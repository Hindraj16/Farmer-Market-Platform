import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";

export default function NotificationSettings() {
  const [emailAlerts, setEmailAlerts] = useState({
    orders: true,
    promotions: false,
    updates: true,
    security: true
  });

  const [smsAlerts, setSmsAlerts] = useState({
    orders: true,
    delivery: true,
    promotions: false
  });

  const [showStatus, setShowStatus] = useState(false);

  const isMasterEnabled = Object.values(emailAlerts).every(Boolean) && Object.values(smsAlerts).every(Boolean);

  const handleMasterToggle = () => {
    const targetState = !isMasterEnabled;
    setEmailAlerts({ orders: targetState, promotions: targetState, updates: targetState, security: targetState });
    setSmsAlerts({ orders: targetState, delivery: targetState, promotions: targetState });
  };

  const handleSave = (e) => {
    e.preventDefault();
    setShowStatus(true);
    setTimeout(() => setShowStatus(false), 3000);
  };

  const ToggleSwitchView = ({ checked, onChange, label, subtext }) => (
    <div className="flex items-start justify-between py-3">
      <div className="space-y-0.5 max-w-xl">
        <p className="text-xs font-bold text-slate-700">{label}</p>
        {subtext && <p className="text-[11px] text-slate-400 font-medium leading-relaxed">{subtext}</p>}
      </div>
      <button
        type="button"
        onClick={onChange}
        className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none shrink-0 ${checked ? "bg-emerald-600" : "bg-slate-200"}`}
      >
        <div className={`w-4 h-4 rounded-full bg-white shadow-xs transform transition-transform duration-200 ${checked ? "translate-x-4" : "translate-x-0"}`} />
      </button>
    </div>
  );

  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.01)] max-w-3xl space-y-6">
      
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="space-y-0.5">
          <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Preference Dashboard</h3>
          <p className="text-[11px] text-slate-400 font-semibold">Toggle global tracking and communication channels.</p>
        </div>
        <button 
          onClick={handleMasterToggle}
          className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${
            isMasterEnabled ? "bg-slate-100 text-slate-600" : "bg-emerald-50 text-emerald-700 border border-emerald-100"
          }`}
        >
          {isMasterEnabled ? "Disable All" : "Enable All Alerts"}
        </button>
      </div>

      {showStatus && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800 text-xs font-bold flex items-center gap-2.5">
          <CheckCircle2 size={16} className="text-emerald-600" />
          Notification configurations saved successfully.
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6 divide-y divide-slate-50">
        <div className="space-y-2">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Email Dispatches</h4>
          <ToggleSwitchView checked={emailAlerts.orders} onChange={() => setEmailAlerts(p => ({...p, orders: !p.orders}))} label="Order Confirmation Logs" subtext="Receive detailed receipts immediately following customer purchases." />
          <ToggleSwitchView checked={emailAlerts.promotions} onChange={() => setEmailAlerts(p => ({...p, promotions: !p.promotions}))} label="Marketing & Campaigns" subtext="Receive occasional newsletters regarding store optimization and vendor incentives." />
          <ToggleSwitchView checked={emailAlerts.updates} onChange={() => setEmailAlerts(p => ({...p, updates: !p.updates}))} label="Product Activity Alerts" subtext="Notifications when stock levels diminish or validation listings change status." />
          <ToggleSwitchView checked={emailAlerts.security} onChange={() => setEmailAlerts(p => ({...p, security: !p.security}))} label="Account Alerts" subtext="Important notifications concerning dashboard authorization locks or password alterations." />
        </div>

        <div className="space-y-2 pt-6">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Cellular SMS Relays</h4>
          <ToggleSwitchView checked={smsAlerts.orders} onChange={() => setSmsAlerts(p => ({...p, orders: !p.orders}))} label="Instant Order SMS Alerts" />
          <ToggleSwitchView checked={smsAlerts.delivery} onChange={() => setSmsAlerts(p => ({...p, delivery: !p.delivery}))} label="Logistics & Delivery Assignment Updates" />
          <ToggleSwitchView checked={smsAlerts.promotions} onChange={() => setSmsAlerts(p => ({...p, promotions: !p.promotions}))} label="Sms Marketing Inbound Offers" />
        </div>

        <div className="pt-6">
          <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-md shadow-emerald-600/10 transition-all cursor-pointer">
            Save Preferences
          </button>
        </div>
      </form>
    </div>
  );
}