import React, { useState } from "react";
import { 
  Globe, Ship, ShieldCheck, DollarSign, ArrowRight, 
  MapPin, Scale, Plus, X, FileText, CheckCircle2, AlertTriangle 
} from "lucide-react";

export default function FarmerExportHub() {
  // --- Active Export Shipments State Matrix ---
  const [shipments, setShipments] = useState([
    {
      id: "EXP-90812",
      destination: "Rotterdam, Netherlands",
      product: "Premium Cavendish Bananas",
      volume: "18,000 kg",
      value: 1450000,
      status: "In Transit",
      customsStatus: "Cleared",
      containerId: "MSCU-8837102"
    },
    {
      id: "EXP-77215",
      destination: "Dubai (Jebel Ali), UAE",
      product: "Fresh Alphonso Mangoes",
      volume: "5,500 kg",
      value: 2100000,
      status: "Port Docking",
      customsStatus: "Under Inspection",
      containerId: "CMAU-4410293"
    }
  ]);

  // --- Global Marketplace Demand Aggregates ---
  const demandHotspots = [
    { market: "European Union", crop: "Organic Ginger & Turmeric", trend: "+24% Demand Hike", risk: "Strict MRL/Pesticide Checks" },
    { market: "Middle East (GCC)", crop: "Premium Basmati & Onions", trend: "+18% Volume Surge", risk: "Standard Phytosanitary Certification" },
    { market: "Southeast Asia", crop: "Fresh Red Chillies & Maize", trend: "+12% Stability Yield", risk: "Import Tariff Variable Quotes" }
  ];

  // --- Modal Operations Setup ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formFields, setFormFields] = useState({
    destination: "",
    product: "",
    volume: "",
    value: "",
    containerId: ""
  });

  const handleCreateExportShipment = (e) => {
    e.preventDefault();
    if (!formFields.destination || !formFields.product || !formFields.volume || !formFields.value) {
      alert("Please configure all required international custom manifest options.");
      return;
    }

    const newShipment = {
      id: `EXP-${Math.floor(10000 + Math.random() * 90000)}`,
      destination: formFields.destination,
      product: formFields.product,
      volume: formFields.volume,
      value: Number(formFields.value),
      status: "Document Processing",
      customsStatus: "Pending APEDA Review",
      containerId: formFields.containerId.trim() || `TGHU-${Math.floor(1000000 + Math.random() * 9000000)}`
    };

    setShipments([newShipment, ...shipments]);
    setIsModalOpen(false);
    alert(`Export Manifest ${newShipment.id} initialized successfully! Sent to APEDA & Customs gateway queue.`);
  };

  return (
    <div className="min-h-screen bg-[#fbfcf9] p-4 sm:p-6 lg:p-8 text-slate-800 antialiased font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* DASHBOARD TOP CONTROL HEADER BAR */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white border border-slate-200/80 p-5 rounded-2xl shadow-xs">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Globe className="text-blue-600 shrink-0 animate-spin-slow" size={24} /> Global Export & Logistics Hub
            </h1>
            <p className="text-xs text-slate-400 font-semibold mt-0.5">
              Coordinate custom manifests, cross-border freight routes, and monitor global container trade clearances.
            </p>
          </div>
          <button
            onClick={() => {
              setFormFields({ destination: "", product: "", volume: "", value: "", containerId: "" });
              setIsModalOpen(true);
            }}
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-wider py-3 px-5 rounded-xl shadow-md shadow-blue-100 flex items-center justify-center gap-1.5 transition-all active:scale-98"
          >
            <Plus size={15} /> Create Export Manifest
          </button>
        </div>

        {/* TOPPING LAYER: GLOBAL DEMAND WATCH INDEX */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {demandHotspots.map((spot, idx) => (
            <div key={idx} className="bg-white border border-slate-200/80 p-4 rounded-xl shadow-2xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black uppercase text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-md">
                  {spot.market}
                </span>
                <span className="text-xs font-bold text-emerald-600">{spot.trend}</span>
              </div>
              <h4 className="font-extrabold text-sm text-slate-900 truncate">{spot.crop}</h4>
              <p className="text-[11px] font-medium text-amber-600 flex items-center gap-1 bg-amber-50/50 p-1.5 rounded-md border border-amber-100/40">
                <AlertTriangle size={11} className="shrink-0" /> {spot.risk}
              </p>
            </div>
          ))}
        </div>

        {/* WORKSPACE MIDDLE LAYER SPLIT LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* LEFT CONTAINER: PRIMARY FREIGHT MANAGEMENT TABLE */}
          <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h3 className="text-xs uppercase tracking-wider font-black text-slate-400">Active Cargo Matrix</h3>
              <span className="text-[11px] font-black uppercase text-blue-600 tracking-wider bg-blue-50 px-2.5 py-0.5 border border-blue-100 rounded-md flex items-center gap-1">
                <Ship size={12} /> Live Freight Intercept
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {shipments.map((ship) => (
                <div key={ship.id} className="p-4 sm:p-5 hover:bg-slate-50/30 transition-colors space-y-3.5">
                  
                  {/* Row Top Section */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50/50 px-2 py-0.5 rounded border border-blue-100">
                          {ship.id}
                        </span>
                        <h4 className="font-extrabold text-slate-900 text-sm sm:text-base">{ship.product}</h4>
                      </div>
                      <p className="text-xs text-slate-400 font-semibold mt-0.5 flex items-center gap-1">
                        <MapPin size={12} className="text-slate-300" /> Bound for <span className="text-slate-700 font-bold">{ship.destination}</span>
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2">
                      <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                        ship.status === "In Transit" ? "bg-purple-50 text-purple-600 border-purple-100" :
                        ship.status === "Port Docking" ? "bg-amber-50 text-amber-600 border-amber-100" :
                        "bg-slate-50 text-slate-500 border-slate-200"
                      }`}>
                        {ship.status}
                      </span>
                    </div>
                  </div>

                  {/* Row Bottom Details Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50/50 p-3 rounded-xl border border-slate-100 text-xs font-semibold">
                    <div>
                      <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Volume Metric</p>
                      <p className="text-slate-800 mt-0.5">{ship.volume}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Invoice Value</p>
                      <p className="text-emerald-600 font-black mt-0.5">₹{ship.value.toLocaleString("en-IN")}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Container Ref</p>
                      <p className="text-slate-600 font-mono mt-0.5">{ship.containerId}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Customs Node</p>
                      <p className={`mt-0.5 font-bold ${ship.customsStatus === "Cleared" ? "text-emerald-600" : "text-amber-600"}`}>
                        {ship.customsStatus}
                      </p>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          </div>

          {/* RIGHT CONTAINER: REGULATORY GATEWAY SIDEBAR CHECKPOINT */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
            <h3 className="text-xs uppercase tracking-wider font-black text-slate-400 flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-slate-500" /> Export Compliance Protocol
            </h3>
            
            <p className="text-xs font-medium text-slate-500 leading-relaxed">
              Global logistics require valid dynamic certification files prior to destination port custom inspections. Ensure records match guidelines.
            </p>

            <div className="space-y-2.5 pt-1">
              <div className="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-100 bg-slate-50/40">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-extrabold text-slate-800">APEDA Phytosanitary Clearance</p>
                  <p className="text-slate-400 font-medium text-[11px]">Required for all European & Middle East crop containers.</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-100 bg-slate-50/40">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-extrabold text-slate-800">MRL Certificate Validation</p>
                  <p className="text-slate-400 font-medium text-[11px]">Maximum Residue Limit test protocols uploaded to cloud ledger.</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-2.5 rounded-xl border border-dashed border-slate-200 bg-white">
                <FileText size={16} className="text-blue-500 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-extrabold text-slate-800">Export Bill of Lading (B/L)</p>
                  <p className="text-slate-400 font-medium text-[11px]">Generated upon physical container handover at coastal terminal portals.</p>
                </div>
              </div>
            </div>

            <button 
              onClick={() => alert("Downloading digital compliance checklist portfolio...")}
              className="w-full text-center border border-slate-200 hover:bg-slate-50 text-slate-700 font-black text-xs uppercase tracking-wider py-2.5 rounded-xl transition-all"
            >
              Download Export Guidebook
            </button>
          </div>

        </div>
      </div>

      {/* --- EXPORT CREATION SYSTEM DIALOG MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-md shadow-xl border border-slate-100 flex flex-col overflow-hidden max-h-[92vh]">
            
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-100 bg-slate-50/50">
              <h4 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-1.5">
                <FileText size={16} className="text-blue-600" /> Configure Trade Custom Manifest
              </h4>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 transition"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateExportShipment} className="p-4 sm:p-5 space-y-4 overflow-y-auto pb-8 sm:pb-5">
              <div>
                <label className="block text-xs font-black uppercase text-slate-400 tracking-wider mb-1">Product Description *</label>
                <input 
                  type="text" 
                  value={formFields.product}
                  onChange={(e) => setFormFields({ ...formFields, product: e.target.value })}
                  placeholder="e.g. Hydroponic Premium Chilli"
                  className="w-full text-sm font-semibold border border-slate-200 rounded-xl px-3.5 py-2.5 focus:border-blue-600 focus:outline-hidden bg-slate-50/30 transition"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-slate-400 tracking-wider mb-1">Destination Port & Nation *</label>
                <input 
                  type="text" 
                  value={formFields.destination}
                  onChange={(e) => setFormFields({ ...formFields, destination: e.target.value })}
                  placeholder="e.g. Tokyo Port, Japan"
                  className="w-full text-sm font-semibold border border-slate-200 rounded-xl px-3.5 py-2.5 focus:border-blue-600 focus:outline-hidden bg-slate-50/30 transition"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black uppercase text-slate-400 tracking-wider mb-1">Total Weight *</label>
                  <input 
                    type="text" 
                    value={formFields.volume}
                    onChange={(e) => setFormFields({ ...formFields, volume: e.target.value })}
                    placeholder="e.g. 12,500 kg"
                    className="w-full text-sm font-semibold border border-slate-200 rounded-xl px-3.5 py-2.5 focus:border-blue-600 focus:outline-hidden bg-slate-50/30 transition"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-black uppercase text-slate-400 tracking-wider mb-1">FOB Value (₹) *</label>
                  <input 
                    type="number" 
                    value={formFields.value}
                    onChange={(e) => setFormFields({ ...formFields, value: e.target.value })}
                    placeholder="e.g. 850000"
                    className="w-full text-sm font-semibold border border-slate-200 rounded-xl px-3.5 py-2.5 focus:border-blue-600 focus:outline-hidden bg-slate-50/30 transition"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-slate-400 tracking-wider mb-1">ISO Shipping Container ID (Optional)</label>
                <input 
                  type="text" 
                  value={formFields.containerId}
                  onChange={(e) => setFormFields({ ...formFields, containerId: e.target.value })}
                  placeholder="e.g. MEDU-7721890"
                  className="w-full text-sm font-semibold border border-slate-200 rounded-xl px-3.5 py-2.5 focus:border-blue-600 focus:outline-hidden bg-slate-50/30 transition"
                />
              </div>

              <div className="flex gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 border border-slate-200 text-slate-600 font-bold text-xs uppercase tracking-wider py-3 rounded-xl hover:bg-slate-50 transition"
                >
                  Dismiss
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white font-bold text-xs uppercase tracking-wider py-3 rounded-xl hover:bg-blue-700 shadow-xs transition"
                >
                  File Manifest
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}