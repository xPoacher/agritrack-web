import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { ShieldCheck, LogOut } from 'lucide-react';

export default function AdminOverview({ onLogout }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/admin/overview').then((res) => setData(res.data)).catch(console.error);
  }, []);

  return (
    <div className="min-h-screen bg-[#F1F8E9] p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center bg-white p-5 rounded-lg border border-[#C8E6C9] mb-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-[#1B5E20]" size={26} />
            <h1 className="text-2xl font-bold text-[#1B5E20]">AgriTrack System Admin</h1>
          </div>
          <button onClick={onLogout} className="flex items-center gap-1 text-red-600 font-bold">
            <LogOut size={18} /> Logout
          </button>
        </div>

        {!data ? (
          <p className="text-center text-[#1B5E20] font-bold">Loading platform telemetry...</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {Object.entries(data.counts).map(([label, value]) => (
              <div key={label} className="bg-white p-5 rounded-lg border border-[#C8E6C9] text-center">
                <div className="text-3xl font-bold text-[#2E7D32]">{value}</div>
                <div className="text-xs uppercase tracking-wider text-[#757575] mt-1">{label}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}