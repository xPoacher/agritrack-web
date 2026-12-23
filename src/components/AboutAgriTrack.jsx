import React, { useEffect, useState } from 'react';
import { Sprout, ShieldCheck, Smartphone, TrendingUp, Users, Globe, ArrowRight } from 'lucide-react';
import { api } from '../api';

const PILLARS = [
  {
    id: 'direct',
    title: 'Direct Farm-to-Buyer Trade',
    summary: 'Eliminate middlemen by connecting verified Kenyan buyers directly with registered farmers.',
    detail: 'Buyers browse live crop inventory, view exact locations on Google Maps, contact farmers via Call, SMS, or WhatsApp, and submit binding KES/kg bids or yield reservations.',
    image: 'https://images.unsplash.com/photo-1595841696677-6489ff3f8cd1?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'offline',
    title: 'Offline-First Sync & USSD',
    summary: 'Built for rural connectivity using WatermelonDB local SQLite sync and SMS/USSD fallback.',
    detail: 'Farmers log crop cycles, adjust stock quantities, and respond to buyer offers offline from Android. As soon as connectivity returns, AgriTrack silently syncs with Neon PostgreSQL.',
    image: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'trust',
    title: 'Verified Trade Execution',
    summary: 'Transparent fulfillment rates computed from actual accepted vs. resolved buyer trades.',
    detail: 'Every accepted reservation automatically deducts reserved kilograms from available stock, preventing double-selling and producing exportable CSV/PDF audit reports.',
    image: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=900&q=80',
  },
];

export default function AboutAgriTrack() {
  const [stats, setStats] = useState(null);
  const [activePillar, setActivePillar] = useState(PILLARS[0].id);

  useEffect(() => {
    api
      .get('/public/stats')
      .then((res) => setStats(res.data))
      .catch(() => setStats(null));
  }, []);

  const current = PILLARS.find((p) => p.id === activePillar) || PILLARS[0];

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      <div className="relative overflow-hidden rounded-2xl bg-[#1B5E20] text-white shadow-lg">
        <img
          src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1400&q=80"
          alt="Farmland"
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="relative p-8 md:p-12 max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-2 bg-white/15 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
            <Sprout size={14} /> Live Agricultural Supply Chain Platform
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold leading-tight">
            Connecting Farmers & Verified Buyers with Real-Time Transparency
          </h1>
          <p className="text-[#E8F5E9] text-sm md:text-base">
            AgriTrack tracks crop cycles from planting to harvest, enables direct yield reservation,
            automates offline-to-cloud synchronization, and reports verified trade execution metrics.
          </p>
        </div>
      </div>

      {/* Live Interaction Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-[#C8E6C9] shadow-sm transition hover:-translate-y-0.5">
          <div className="flex items-center gap-2 text-xs uppercase text-[#757575] font-semibold">
            <TrendingUp size={15} className="text-[#2E7D32]" /> Trade Success Rate
          </div>
          <div className="text-3xl font-extrabold text-[#1B5E20] mt-2">
            {stats ? `${stats.fulfillmentRate}%` : '—'}
          </div>
          <div className="w-full bg-[#E8F5E9] h-2 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-[#2E7D32] h-full transition-all duration-700"
              style={{ width: `${stats?.fulfillmentRate ?? 0}%` }}
            />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-[#C8E6C9] shadow-sm transition hover:-translate-y-0.5">
          <div className="flex items-center gap-2 text-xs uppercase text-[#757575] font-semibold">
            <Users size={15} className="text-[#2E7D32]" /> Network Participants
          </div>
          <div className="text-3xl font-extrabold text-[#1B5E20] mt-2">
            {stats ? stats.totalFarmers + stats.totalBuyers : '—'}
          </div>
          <div className="text-xs text-[#757575] mt-1">
            {stats ? `${stats.totalFarmers} Farmers • ${stats.totalBuyers} Buyers` : 'Loading live data...'}
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-[#C8E6C9] shadow-sm transition hover:-translate-y-0.5">
          <div className="flex items-center gap-2 text-xs uppercase text-[#757575] font-semibold">
            <Globe size={15} className="text-[#2E7D32]" /> Active Stock Pool
          </div>
          <div className="text-3xl font-extrabold text-[#1B5E20] mt-2">
            {stats ? `${stats.totalStockKg.toLocaleString()} kg` : '—'}
          </div>
          <div className="text-xs text-[#757575] mt-1">
            {stats ? `${stats.totalCropLots} lots across ${stats.activeRegions} regions` : 'Loading...'}
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-[#C8E6C9] shadow-sm transition hover:-translate-y-0.5">
          <div className="flex items-center gap-2 text-xs uppercase text-[#757575] font-semibold">
            <ShieldCheck size={15} className="text-[#2E7D32]" /> Trades Executed
          </div>
          <div className="text-3xl font-extrabold text-[#1B5E20] mt-2">
            {stats ? stats.acceptedOffers : '—'}
          </div>
          <div className="text-xs text-[#757575] mt-1">
            {stats ? `${stats.totalTradedKg.toLocaleString()} kg reserved/procured` : 'Loading...'}
          </div>
        </div>
      </div>

      {/* Interactive Pillars */}
      <div className="bg-white rounded-2xl border border-[#C8E6C9] overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-2">
        <div className="p-6 space-y-3">
          <h2 className="text-xl font-bold text-[#1B5E20] mb-4">What AgriTrack Offers</h2>
          {PILLARS.map((pillar) => {
            const active = pillar.id === activePillar;
            return (
              <button
                key={pillar.id}
                type="button"
                onClick={() => setActivePillar(pillar.id)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${
                  active
                    ? 'bg-[#E8F5E9] border-[#2E7D32] shadow-sm'
                    : 'bg-white border-slate-200 hover:bg-[#F1F8E9]'
                }`}
              >
                <div className="flex items-center justify-between font-bold text-[#1B5E20]">
                  <span>{pillar.title}</span>
                  <ArrowRight size={16} className={active ? 'translate-x-1 transition' : 'opacity-40'} />
                </div>
                <p className="text-xs text-[#616161] mt-1">{pillar.summary}</p>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col justify-between bg-[#F1F8E9]">
          <img src={current.image} alt={current.title} className="w-full h-64 object-cover" />
          <div className="p-6 space-y-2">
            <div className="text-xs uppercase font-bold text-[#2E7D32] flex items-center gap-1.5">
              <Smartphone size={14} /> How It Works
            </div>
            <h3 className="text-lg font-bold text-[#1B5E20]">{current.title}</h3>
            <p className="text-sm text-[#424242] leading-relaxed">{current.detail}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
