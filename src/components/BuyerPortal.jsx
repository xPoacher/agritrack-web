import React, { useState } from 'react';
import { Store, ClipboardList, LogOut, Sprout } from 'lucide-react';
import GlobalStockFeed from './GlobalStockFeed';
import BuyerDashboard from './BuyerDashboard';

export default function BuyerPortal({ buyerEmail, buyerToken, companyName, onLogout }) {
  const [activeView, setActiveView] = useState('marketplace');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">AgriTrack</h1>
              <p className="text-xs text-slate-500">
                {companyName ? `${companyName} • ` : ''}{buyerEmail}
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setActiveView('marketplace')}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                activeView === 'marketplace'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Store className="h-4 w-4" />
              Marketplace
            </button>
            <button
              type="button"
              onClick={() => setActiveView('offers')}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                activeView === 'offers'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ClipboardList className="h-4 w-4" />
              My Offers
            </button>
          </nav>

          <button
            type="button"
            onClick={onLogout}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-red-600"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {activeView === 'marketplace' ? (
          <GlobalStockFeed
            buyerEmail={buyerEmail}
            buyerToken={buyerToken}
            companyName={companyName}
          />
        ) : (
          <BuyerDashboard
            buyerEmail={buyerEmail}
            buyerToken={buyerToken}
            companyName={companyName}
          />
        )}
      </main>
    </div>
  );
}
