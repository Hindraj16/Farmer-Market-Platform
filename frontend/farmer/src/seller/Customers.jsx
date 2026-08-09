import React from 'react';
import { Users, Mail, Phone, MapPin, ShoppingBag, ArrowUpRight } from 'lucide-react';

export default function Customers() {
  const clients = [
    { name: 'Aarav Mehta', mail: 'aarav.mehta@gmail.com', mobile: '+91 98765 43210', region: 'Mumbai, MH', volume: '14 Orders', totalValue: '₹18,450', tenure: 'Member since May 2024' },
    { name: 'Priya Sharma', mail: 'sharma.priya@yahoo.com', mobile: '+91 91234 56789', region: 'Pune, MH', volume: '8 Orders', totalValue: '₹6,120', tenure: 'Member since Aug 2024' },
    { name: 'Rohan Verma', mail: 'rohanv@outlook.com', mobile: '+91 88776 65544', region: 'Delhi, NCR', volume: '22 Orders', totalValue: '₹34,900', tenure: 'Member since Jan 2024' },
    { name: 'Sneha Patel', mail: 'patel.sneha@gmail.com', mobile: '+91 76543 21098', region: 'Ahmedabad, GJ', volume: '5 Orders', totalValue: '₹4,300', tenure: 'Member since Nov 2024' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Customer Base Metrics</h2>
        <p className="text-slate-500 text-sm">Review profile details, location demographics, and aggregate transaction histories for consumers.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {clients.map((client, index) => (
          <div key={index} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 flex flex-col justify-between hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg">
                  {client.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-base">{client.name}</h3>
                  <span className="text-xs text-slate-400 font-medium">{client.tenure}</span>
                </div>
              </div>
              <span className="p-1.5 rounded-lg bg-slate-50 text-slate-400 hover:text-slate-700 cursor-pointer">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>

            <div className="grid grid-cols-2 gap-y-2 gap-x-4 border-y border-slate-100 py-3 text-xs font-medium text-slate-600">
              <div className="flex items-center gap-2 truncate">
                <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                <span>{client.mail}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                <span>{client.mobile}</span>
              </div>
              <div className="flex items-center gap-2 col-span-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                <span>{client.region}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-emerald-600" />
                <span className="text-sm text-slate-700 font-semibold">{client.volume}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block text-right font-medium">Gross Value</span>
                <span className="text-base font-extrabold text-slate-900">{client.totalValue}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}