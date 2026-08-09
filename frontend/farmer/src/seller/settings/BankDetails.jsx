import React, { useState } from "react";
import { ShieldCheck, CheckCircle2 } from "lucide-react";

export default function BankDetails() {
  const [bankData, setBankData] = useState({
    accountHolder: "Ramesh Kumar",
    bankName: "State Bank of India",
    accountNumber: "30012345678",
    confirmAccountNumber: "30012345678",
    ifscCode: "SBIN0001234",
    branchName: "Jaipur Main Branch",
    upiId: "rameshorganic@upi"
  });

  const [showStatus, setShowStatus] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setBankData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (bankData.accountNumber !== bankData.confirmAccountNumber) {
      alert("Account numbers do not match.");
      return;
    }
    setShowStatus(true);
    setTimeout(() => setShowStatus(false), 3000);
  };

  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.01)] max-w-4xl space-y-6">
      
      {/* Security Banner Panel */}
      <div className="bg-emerald-50/60 border border-emerald-100/60 rounded-xl p-4 flex gap-3.5 items-start">
        <ShieldCheck className="text-emerald-600 shrink-0 mt-0.5" size={18} />
        <div className="text-xs space-y-1">
          <h4 className="font-black text-emerald-900 uppercase tracking-wide">Secure Settlement System</h4>
          <p className="text-emerald-700 font-medium leading-relaxed">
            Your banking records are encrypted securely. Settlement transfers occur automatically based on your marketplace payout cycle metrics.
          </p>
        </div>
      </div>

      {showStatus && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800 text-xs font-bold flex items-center gap-2.5">
          <CheckCircle2 size={16} className="text-emerald-600" />
          Settlement records updated successfully.
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase mb-2">Account Holder Name</label>
            <input type="text" name="accountHolder" value={bankData.accountHolder} onChange={handleInputChange} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-emerald-500" required />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase mb-2">Bank Name</label>
            <input type="text" name="bankName" value={bankData.bankName} onChange={handleInputChange} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-emerald-500" required />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase mb-2">Account Number</label>
            <input type="password" name="accountNumber" value={bankData.accountNumber} onChange={handleInputChange} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-emerald-500" required />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase mb-2">Confirm Account Number</label>
            <input type="text" name="confirmAccountNumber" value={bankData.confirmAccountNumber} onChange={handleInputChange} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-emerald-500" required />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase mb-2">IFSC Code</label>
            <input type="text" name="ifscCode" value={bankData.ifscCode} onChange={handleInputChange} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-emerald-500" required />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase mb-2">Branch Name</label>
            <input type="text" name="branchName" value={bankData.branchName} onChange={handleInputChange} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-emerald-500" required />
          </div>
        </div>

        <div className="border-t border-slate-50 pt-6">
          <div className="max-w-md">
            <label className="block text-xs font-black text-slate-400 uppercase mb-2">UPI ID (Optional settlement backup)</label>
            <input type="text" name="upiId" value={bankData.upiId} onChange={handleInputChange} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-emerald-500" placeholder="username@bank" />
          </div>
        </div>

        <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-md shadow-emerald-600/10 transition-all cursor-pointer">
          Save Bank Details
        </button>
      </form>
    </div>
  );
}