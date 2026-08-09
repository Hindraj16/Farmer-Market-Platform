import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";

export default function PaymentSettings() {
  const [paymentConfig, setPaymentConfig] = useState({
    payoutMethod: "Bank Transfer",
    minLimit: "5000",
    schedule: "Weekly"
  });

  const [gatewayGateways, setGatewayGateways] = useState({
    cod: true,
    razorpay: true,
    upi: true,
    wallet: false
  });

  const [showStatus, setShowStatus] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPaymentConfig(prev => ({ ...prev, [name]: value }));
  };

  const handleToggle = (key) => {
    setGatewayGateways(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setShowStatus(true);
    setTimeout(() => setShowStatus(false), 3000);
  };

  const ToggleItemRow = ({ checked, onChange, title, description }) => (
    <div className="flex items-center justify-between py-4">
      <div className="space-y-0.5 pr-4">
        <p className="text-xs font-black text-slate-700 uppercase tracking-wide">{title}</p>
        <p className="text-[11px] text-slate-400 font-medium leading-relaxed">{description}</p>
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
    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.01)] max-w-4xl space-y-8">
      
      {showStatus && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800 text-xs font-bold flex items-center gap-2.5">
          <CheckCircle2 size={16} className="text-emerald-600" />
          Gateway configurations and payout limits saved.
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8 divide-y divide-slate-50">
        
        {/* Core Automated Payout Form Section */}
        <div className="space-y-5">
          <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-2">Automated Ledger Payouts</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase mb-2">Primary Payout Method</label>
              <select name="payoutMethod" value={paymentConfig.payoutMethod} onChange={handleInputChange} className="w-full border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-emerald-500 cursor-pointer">
                <option value="Bank Transfer">Direct Bank Transfer</option>
                <option value="UPI">UPI Instant Settlement</option>
                <option value="Wallet">FarmFresh Escrow Wallet</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase mb-2">Minimum Settlement Threshold (₹)</label>
              <input type="number" name="minLimit" value={paymentConfig.minLimit} onChange={handleInputChange} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-emerald-500" />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase mb-2">Payout Release Schedule</label>
              <select name="schedule" value={paymentConfig.schedule} onChange={handleInputChange} className="w-full border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-emerald-500 cursor-pointer">
                <option value="Daily">Daily Clearance Cycle</option>
                <option value="Weekly">Weekly (Every Monday)</option>
                <option value="Monthly">Monthly Liquidity Release</option>
              </select>
            </div>
          </div>
        </div>

        {/* Customer Gateway Configurations Section */}
        <div className="space-y-4 pt-6">
          <div>
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Accepted Gateway Options</h3>
            <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Toggle purchase instruments allowed for buyer checkouts.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-2 divide-y md:divide-y-0 divide-slate-50">
            <ToggleItemRow checked={gatewayGateways.cod} onChange={() => handleToggle("cod")} title="Cash On Delivery (COD)" description="Permit customers to clear balance points inside localized field drop-offs." />
            <ToggleItemRow checked={gatewayGateways.razorpay} onChange={() => handleToggle("razorpay")} title="Credit/Debit Cards (Razorpay)" description="Process standard global merchant card checkouts through secure gateway integrations." />
            <ToggleItemRow checked={gatewayGateways.upi} onChange={() => handleToggle("upi")} title="Instant BHIM UPI Relays" description="Accept instant mobile transfers through app redirection arrays." />
            <ToggleItemRow checked={gatewayGateways.wallet} onChange={() => handleToggle("wallet")} title="FarmFresh App Wallet Pay" description="Allow buyers to liquidate internal voucher assets or refund pools directly." />
          </div>
        </div>

        <div className="pt-6">
          <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-md shadow-emerald-600/10 transition-all cursor-pointer">
            Save Payment Rules
          </button>
        </div>

      </form>
    </div>
  );
}