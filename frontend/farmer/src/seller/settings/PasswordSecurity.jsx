import React, { useState } from "react";
import { Eye, EyeOff, ShieldAlert, Monitor, MapPin, CheckCircle2 } from "lucide-react";

export default function PasswordSecurity() {
  const [passwords, setPasswords] = useState({ current: "", new: "", confirm: "" });
  const [showPass, setShowPass] = useState({ current: false, new: false, confirm: false });
  const [showStatus, setShowStatus] = useState(false);

  const [activeSessions, setActiveSessions] = useState([
    { id: 1, device: "Chrome / Windows Desktop", location: "Jaipur, India", lastLogin: "Active Now", status: "Current Session" },
    { id: 2, device: "Safari / iPhone 14 Pro", location: "Mumbai, India", lastLogin: "08 Jul 2026", status: "Authorized" },
    { id: 3, device: "Firefox / MacOS Terminal", location: "Delhi, India", lastLogin: "03 Jul 2026", status: "Authorized" }
  ]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPasswords(prev => ({ ...prev, [name]: value }));
  };

  const getPasswordStrength = () => {
    const val = passwords.new;
    if (!val) return { label: "Empty", scoreClass: "bg-slate-100", labelClass: "text-slate-400 w-0" };
    if (val.length < 6) return { label: "Weak", scoreClass: "bg-rose-500 w-1/3", labelClass: "text-rose-500" };
    if (val.length < 10 || !/[A-Z]/.test(val) || !/[0-9]/.test(val)) return { label: "Fair", scoreClass: "bg-amber-500 w-2/3", labelClass: "text-amber-500" };
    return { label: "Strong", scoreClass: "bg-emerald-500 w-full", labelClass: "text-emerald-500" };
  };

  const handlePasswordReset = (e) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      alert("New keys do not match validation fields.");
      return;
    }
    setShowStatus(true);
    setPasswords({ current: "", new: "", confirm: "" });
    setTimeout(() => setShowStatus(false), 3000);
  };

  const handleTerminalLogout = () => {
    setActiveSessions([activeSessions[0]]);
    alert("Terminated all secondary account credentials successfully.");
  };

  const strength = getPasswordStrength();

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 max-w-6xl">
      <div className="xl:col-span-2 space-y-6">
        
        {/* Input Form Module Container */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.01)]">
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider mb-6">Modify Account Password</h3>
          
          {showStatus && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800 text-xs font-bold flex items-center gap-2.5">
              <CheckCircle2 size={16} className="text-emerald-600" />
              Password verification updated successfully.
            </div>
          )}

          <form onSubmit={handlePasswordReset} className="space-y-5">
            {["current", "new", "confirm"].map((field) => (
              <div key={field} className="max-w-md">
                <label className="block text-xs font-black text-slate-400 uppercase mb-2">
                  {field === "current" ? "Current Password" : field === "new" ? "New Password" : "Confirm New Password"}
                </label>
                <div className="relative">
                  <input
                    type={showPass[field] ? "text" : "password"}
                    name={field}
                    value={passwords[field]}
                    onChange={handleInputChange}
                    className="w-full border border-slate-200 rounded-xl pl-4 pr-10 py-2.5 text-xs font-bold text-slate-700 focus:outline-emerald-500"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(p => ({ ...p, [field]: !p[field] }))}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showPass[field] ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                
                {/* Dynamically insert dynamic strength logic under the new field item view */}
                {field === "new" && passwords.new && (
                  <div className="mt-2 space-y-1">
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full transition-all duration-300 ${strength.scoreClass}`} />
                    </div>
                    <span className={`text-[10px] font-black uppercase tracking-wider ${strength.labelClass}`}>Security: {strength.label}</span>
                  </div>
                )}
              </div>
            ))}

            <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-md shadow-emerald-600/10 transition-all cursor-pointer">
              Update Password
            </button>
          </form>
        </div>

        {/* Device History Session Framework Wrapper */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.01)]">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div className="space-y-0.5">
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Device Authorization History</h3>
              <p className="text-[11px] text-slate-400 font-semibold">Active access locations assigned to this seller profile.</p>
            </div>
            <button onClick={handleTerminalLogout} className="text-rose-600 border border-rose-100 bg-rose-50/30 hover:bg-rose-50 text-[10px] font-black uppercase tracking-wider px-3 py-2 rounded-xl transition">
              Logout From All Devices
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-50 text-[10px] font-black uppercase tracking-wider text-slate-400">
                  <th className="pb-3 font-black">Device Platform</th>
                  <th className="pb-3 font-black">Location</th>
                  <th className="pb-3 font-black">Last System Access</th>
                  <th className="pb-3 text-right font-black">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-bold text-slate-600">
                {activeSessions.map((session) => (
                  <tr key={session.id} className="hover:bg-slate-50/40 transition-colors">
                    <td className="py-3.5 flex items-center gap-2.5 text-slate-800">
                      <Monitor size={15} className="text-slate-400" />
                      {session.device}
                    </td>
                    <td className="py-3.5"><span className="flex items-center gap-1"><MapPin size={12} className="text-slate-400" />{session.location}</span></td>
                    <td className="py-3.5 font-medium text-slate-400">{session.lastLogin}</td>
                    <td className="py-3.5 text-right">
                      <span className={`text-[9px] font-black uppercase tracking-wide px-2 py-0.5 rounded-md ${session.id === 1 ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                        {session.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Password Guideline Card Side Column Context */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.01)] h-fit space-y-4">
        <div className="flex items-center gap-2 text-slate-800">
          <ShieldAlert className="text-emerald-600" size={18} />
          <h4 className="text-xs font-black uppercase tracking-wider">Credential Guidelines</h4>
        </div>
        <p className="text-[11px] text-slate-400 font-medium leading-relaxed">
          To build robust framework isolation barriers protecting earnings logs, make sure your new password implements these metrics:
        </p>
        <ul className="text-xs font-bold text-slate-600 space-y-2.5 pl-1">
          <li className="flex items-center gap-2 text-slate-500"><span className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" /> Minimum 10 characters length</li>
          <li className="flex items-center gap-2 text-slate-500"><span className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" /> One upper-case token minimum ($A-Z$)</li>
          <li className="flex items-center gap-2 text-slate-500"><span className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" /> One numeric marker element ($0-9$)</li>
          <li className="flex items-center gap-2 text-slate-500"><span className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" /> One operational special regex symbol</li>
        </ul>
      </div>
    </div>
  );
}