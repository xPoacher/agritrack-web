import React, { useEffect, useState } from 'react';
import { Store, LayoutDashboard, Info, AlertTriangle, LogOut, ShieldCheck } from 'lucide-react';
import GlobalStockFeed from './GlobalStockFeed';
import BuyerDashboard from './BuyerDashboard';
import AboutAgriTrack from './AboutAgriTrack';
import ReportProblem from './ReportProblem';
import { api } from '../api';

export default function BuyerPortal({ buyerEmail, buyerToken, companyName, onLogout }) {
  const [view, setView] = useState('feed');
  const [billing, setBilling] = useState(null);
  const [billingOpen, setBillingOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [paying, setPaying] = useState(false);

  const loadBilling = async () => {
    try {
      const res = await api.get(`/payments/status?buyerEmail=${encodeURIComponent(buyerEmail || '')}`);
      setBilling(res.data);
    } catch {
      setBilling(null);
    }
  };

  useEffect(() => {
    if (buyerEmail) loadBilling();
  }, [buyerEmail]);

  const handleCheckout = async (paymentType) => {
    setPaying(true);
    try {
      await api.post('/payments/checkout', {
        buyerEmail,
        companyName,
        paymentType,
        phoneNumber: phone || undefined,
      });
      await loadBilling();
      setBillingOpen(false);
      alert(
        paymentType === 'SUBSCRIPTION'
          ? 'Monthly subscription activated! Unlimited offers unlocked for 30 days.'
          : 'Reservation credit added! You can now submit 1 offer.'
      );
    } catch (err) {
      alert(err.response?.data?.message || 'Payment checkout failed.');
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F8E9] flex flex-col">
      <nav className="bg-white border-b border-[#C8E6C9] px-4 py-3 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-30 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setView('feed')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-bold ${
              view === 'feed' ? 'bg-[#1B5E20] text-white' : 'text-[#424242] hover:bg-[#E8F5E9]'
            }`}
          >
            <Store size={16} /> Marketplace
          </button>
          <button
            type="button"
            onClick={() => setView('dashboard')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-bold ${
              view === 'dashboard' ? 'bg-[#1B5E20] text-white' : 'text-[#424242] hover:bg-[#E8F5E9]'
            }`}
          >
            <LayoutDashboard size={16} /> My Offers
          </button>
          <button
            type="button"
            onClick={() => setView('about')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-bold ${
              view === 'about' ? 'bg-[#1B5E20] text-white' : 'text-[#424242] hover:bg-[#E8F5E9]'
            }`}
          >
            <Info size={16} /> About AgriTrack
          </button>
          <button
            type="button"
            onClick={() => setView('report')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-bold ${
              view === 'report' ? 'bg-[#F57C00] text-white' : 'text-[#424242] hover:bg-[#FFF3E0]'
            }`}
          >
            <AlertTriangle size={16} /> Report Problem
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setBillingOpen(true)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${
              billing?.canSubmitOffers
                ? 'bg-[#E8F5E9] text-[#1B5E20] border-[#A5D6A7]'
                : 'bg-[#FFF3E0] text-[#E65100] border-[#FFCC80]'
            }`}
          >
            <ShieldCheck size={14} />
            {billing?.hasActiveSubscription
              ? 'Pro Active'
              : billing?.unusedReservationCredits > 0
              ? `${billing.unusedReservationCredits} Credit(s)`
              : 'Activate Access'}
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 bg-red-50 text-red-600 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-red-100"
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </nav>

      <div className="flex-1">
        {view === 'feed' && (
          <GlobalStockFeed
            buyerEmail={buyerEmail}
            buyerToken={buyerToken}
            companyName={companyName}
          />
        )}
        {view === 'dashboard' && (
          <BuyerDashboard buyerEmail={buyerEmail} buyerToken={buyerToken} />
        )}
        {view === 'about' && <AboutAgriTrack />}
        {view === 'report' && (
          <ReportProblem buyerEmail={buyerEmail} companyName={companyName} />
        )}
      </div>

      {billingOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full border border-[#C8E6C9] shadow-2xl space-y-4">
            <h3 className="text-xl font-bold text-[#1B5E20]">AgriTrack Buyer Access</h3>
            <p className="text-sm text-[#616161]">
              Choose a plan to unlock procurement bids and yield reservations.
            </p>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="M-Pesa Phone (optional for sandbox, e.g. 0712345678)"
              className="w-full border border-[#A5D6A7] rounded-lg px-3 py-2 text-sm"
            />
            <div className="space-y-2">
              <button
                type="button"
                disabled={paying}
                onClick={() => handleCheckout('SUBSCRIPTION')}
                className="w-full bg-[#1B5E20] text-white py-3 rounded-lg font-bold hover:bg-[#2E7D32] disabled:opacity-50"
              >
                Monthly Pro Subscription — KES 1,500 / 30 days
              </button>
              <button
                type="button"
                disabled={paying}
                onClick={() => handleCheckout('RESERVATION_FEE')}
                className="w-full bg-[#E8F5E9] text-[#1B5E20] border border-[#A5D6A7] py-3 rounded-lg font-bold hover:bg-[#C8E6C9] disabled:opacity-50"
              >
                Pay-Per-Reservation Fee — KES 150 (1 Offer Credit)
              </button>
              <button
                type="button"
                onClick={() => setBillingOpen(false)}
                className="w-full text-sm text-[#757575] py-2"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
