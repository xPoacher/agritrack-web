import React, { useEffect, useState } from 'react';
import { api } from '../api';
import {
  ShieldCheck,
  LogOut,
  Store,
  Users,
  Sprout,
  ClipboardList,
  RefreshCw,
  Trash2,
  FileSpreadsheet,
  Printer,
  AlertTriangle,
} from 'lucide-react';
import BuyerPortal from './BuyerPortal';
import { exportAdminSystemCsv, printAdminSystemReport } from '../utils/adminReportExport';

export default function AdminOverview({ buyerEmail, buyerToken, companyName, onLogout }) {
  const [portalMode, setPortalMode] = useState('admin');
  const [activeTab, setActiveTab] = useState('offers');
  const [data, setData] = useState(null);
  const [revenue, setRevenue] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [banner, setBanner] = useState('');

  const loadOverview = async () => {
    setLoading(true);
    try {
      const [res, revRes, tktRes] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/payments/admin/revenue').catch(() => ({ data: { totalRevenueKes: 0, activeSubscribers: 0, recentPayments: [] } })),
        api.get('/admin/support/tickets').catch(() => ({ data: [] })),
      ]);
      setData(res.data);
      setRevenue(revRes.data);
      setTickets(Array.isArray(tktRes?.data) ? tktRes.data : []);
    } catch (err) {
      setBanner(err.response?.data?.message || 'Failed to load admin telemetry');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  if (portalMode === 'buyer') {
    return (
      <div>
        <div className="bg-[#1B5E20] text-white px-4 py-2 text-xs flex items-center justify-between">
          <span>Viewing Marketplace as Admin ({buyerEmail})</span>
          <button
            type="button"
            onClick={() => setPortalMode('admin')}
            className="bg-white text-[#1B5E20] font-bold px-3 py-1 rounded hover:bg-[#E8F5E9]"
          >
            Back to Admin Console
          </button>
        </div>
        <BuyerPortal
          buyerEmail={buyerEmail}
          buyerToken={buyerToken}
          companyName={companyName}
          onLogout={onLogout}
        />
      </div>
    );
  }

  const handleToggleVerify = async (buyer) => {
    setBusyId(buyer.id);
    setBanner('');
    try {
      await api.patch(`/admin/buyers/${buyer.id}/verify`, { isVerified: !buyer.isVerified });
      await loadOverview();
    } catch (err) {
      setBanner(err.response?.data?.message || 'Failed to update verification');
    } finally {
      setBusyId('');
    }
  };

  const handleRoleChange = async (buyer, role) => {
    setBusyId(buyer.id);
    setBanner('');
    try {
      await api.patch(`/admin/buyers/${buyer.id}/role`, { role });
      await loadOverview();
    } catch (err) {
      setBanner(err.response?.data?.message || 'Failed to update role');
    } finally {
      setBusyId('');
    }
  };

  const handleOfferStatus = async (offerId, status) => {
    setBusyId(offerId);
    setBanner('');
    try {
      await api.patch(`/admin/offers/${offerId}/status`, { status });
      await loadOverview();
    } catch (err) {
      setBanner(err.response?.data?.message || 'Failed to update offer');
    } finally {
      setBusyId('');
    }
  };

  const handleDeleteCrop = async (cropId) => {
    if (!window.confirm(`Remove crop lot ${cropId}?`)) return;
    setBusyId(cropId);
    setBanner('');
    try {
      await api.delete(`/admin/crops/${cropId}`);
      await loadOverview();
    } catch (err) {
      setBanner(err.response?.data?.message || 'Failed to remove crop lot');
    } finally {
      setBusyId('');
    }
  };


  const handleTicketStatus = async (ticketId, status) => {
    setBusyId(ticketId);
    setBanner('');
    try {
      await api.patch(`/admin/support/tickets/${ticketId}/status`, { status });
      await loadOverview();
    } catch (err) {
      setBanner(err.response?.data?.message || 'Failed to update ticket status');
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F8E9] p-4 sm:p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap justify-between items-center gap-4 bg-white p-5 rounded-xl border border-[#C8E6C9] shadow-sm">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="text-[#1B5E20]" size={28} />
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#1B5E20]">AgriTrack System Admin</h1>
              <p className="text-xs text-[#757575]">{buyerEmail}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => exportAdminSystemCsv(data || {})}
              disabled={!data}
              className="flex items-center gap-1.5 bg-[#E8F5E9] text-[#1B5E20] border border-[#A5D6A7] px-3 py-2 rounded-lg text-sm font-semibold hover:bg-[#C8E6C9] disabled:opacity-50"
            >
              <FileSpreadsheet size={16} /> Export CSV
            </button>
            <button
              type="button"
              onClick={() => printAdminSystemReport(data || {})}
              disabled={!data}
              className="flex items-center gap-1.5 bg-[#1B5E20] text-white px-3 py-2 rounded-lg text-sm font-semibold hover:bg-[#2E7D32] disabled:opacity-50"
            >
              <Printer size={16} /> Print / PDF
            </button>
            <button
              type="button"
              onClick={() => setPortalMode('buyer')}
              className="flex items-center gap-1.5 bg-[#E8F5E9] text-[#1B5E20] px-3.5 py-2 rounded-lg text-sm font-semibold hover:bg-[#C8E6C9]"
            >
              <Store size={16} /> Buyer Marketplace
            </button>
            <button
              type="button"
              onClick={loadOverview}
              className="flex items-center gap-1.5 border border-[#C8E6C9] text-[#424242] px-3 py-2 rounded-lg text-sm font-medium hover:bg-slate-50"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-1.5 bg-red-50 text-red-600 px-3.5 py-2 rounded-lg text-sm font-bold hover:bg-red-100"
            >
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>

        {banner && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {banner}
          </div>
        )}

        {!data ? (
          <p className="text-center text-[#1B5E20] font-bold py-12">Loading platform telemetry...</p>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {Object.entries(data.counts).map(([label, value]) => (
                <div
                  key={label}
                  className="bg-white p-5 rounded-xl border border-[#C8E6C9] text-center shadow-sm"
                >
                  <div className="text-3xl font-bold text-[#2E7D32]">{value}</div>
                  <div className="text-xs uppercase tracking-wider text-[#757575] mt-1">{label}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 bg-white p-2 rounded-xl border border-[#C8E6C9]">
              {[
                { id: 'offers', label: `Offers (${data.recentOffers?.length || 0})`, icon: ClipboardList },
                { id: 'buyers', label: `Buyers (${data.buyers?.length || 0})`, icon: Users },
                { id: 'crops', label: `Crop Lots (${data.recentCrops?.length || 0})`, icon: Sprout },
                { id: 'farmers', label: `Farmers (${data.farmers?.length || 0})`, icon: Users },
                { id: 'revenue', label: `Revenue (KES ${(revenue?.totalRevenueKes || 0).toLocaleString()})`, icon: ShieldCheck },
                { id: 'tickets', label: `Tickets (${tickets.length})`, icon: AlertTriangle },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
                      activeTab === tab.id
                        ? 'bg-[#2E7D32] text-white'
                        : 'text-[#424242] hover:bg-[#F1F8E9]'
                    }`}
                  >
                    <Icon size={16} />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {activeTab === 'revenue' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white p-4 rounded-xl border border-[#C8E6C9]">
                    <div className="text-xs uppercase text-[#757575]">Total Earnings</div>
                    <div className="text-2xl font-bold text-[#1B5E20]">KES {(revenue?.totalRevenueKes || 0).toLocaleString()}</div>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-[#C8E6C9]">
                    <div className="text-xs uppercase text-[#757575]">Subscriptions / Reservation Fees</div>
                    <div className="text-lg font-bold text-[#2E7D32]">
                      KES {(revenue?.subscriptionRevenueKes || 0).toLocaleString()} / KES {(revenue?.reservationRevenueKes || 0).toLocaleString()}
                    </div>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-[#C8E6C9]">
                    <div className="text-xs uppercase text-[#757575]">Active Subscribers</div>
                    <div className="text-2xl font-bold text-[#2E7D32]">{revenue?.activeSubscribers || 0}</div>
                  </div>
                </div>
                <div className="bg-white rounded-xl border border-[#C8E6C9] overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#E8F5E9] text-[#1B5E20] uppercase text-xs">
                      <tr>
                        <th className="px-4 py-3">Receipt</th>
                        <th className="px-4 py-3">Buyer</th>
                        <th className="px-4 py-3">Type</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Method</th>
                        <th className="px-4 py-3">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(revenue?.recentPayments || []).map((p) => (
                        <tr key={p.id}>
                          <td className="px-4 py-3 font-mono text-xs">{p.mpesaReceipt || p.id}</td>
                          <td className="px-4 py-3">
                            <div className="font-semibold">{p.companyName || p.buyerEmail}</div>
                            <div className="text-xs text-slate-500">{p.buyerEmail}</div>
                          </td>
                          <td className="px-4 py-3">{p.paymentType}</td>
                          <td className="px-4 py-3 font-bold text-[#1B5E20]">KES {Number(p.amountKes || 0).toLocaleString()}</td>
                          <td className="px-4 py-3">{p.method}</td>
                          <td className="px-4 py-3 text-xs">{new Date(Number(p.createdAt)).toLocaleString()}</td>
                        </tr>
                      ))}
                      {(revenue?.recentPayments || []).length === 0 && (
                        <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-500">No payments recorded yet.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'tickets' && (
              <div className="bg-white rounded-xl border border-[#C8E6C9] overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#FFF3E0] text-[#E65100] uppercase text-xs">
                    <tr>
                      <th className="px-4 py-3">Ticket ID</th>
                      <th className="px-4 py-3">Reporter</th>
                      <th className="px-4 py-3">Category / Severity</th>
                      <th className="px-4 py-3">Issue</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {tickets.map((t) => (
                      <tr key={t.id}>
                        <td className="px-4 py-3 font-mono text-xs whitespace-nowrap">{t.id}</td>
                        <td className="px-4 py-3">
                          <div className="font-semibold">{t.companyName || t.reporterEmail}</div>
                          <div className="text-xs text-slate-500">{t.reporterEmail}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium">{t.category}</div>
                          <span
                            className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                              t.severity === 'Critical' || t.severity === 'High'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {t.severity}
                          </span>
                        </td>
                        <td className="px-4 py-3 max-w-xs">
                          <div className="font-bold text-[#1B5E20]">{t.subject}</div>
                          <div className="text-xs text-slate-600 mt-0.5 whitespace-pre-wrap">{t.description}</div>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            disabled={busyId === t.id}
                            value={t.status}
                            onChange={(e) => handleTicketStatus(t.id, e.target.value)}
                            className="border border-[#A5D6A7] rounded px-2 py-1 text-xs bg-white font-semibold"
                          >
                            <option value="Open">Open</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-xs whitespace-nowrap">
                          {new Date(Number(t.createdAt)).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                    {tickets.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                          No problem reports submitted yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'offers' && (
              <div className="bg-white rounded-xl border border-[#C8E6C9] overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#E8F5E9] text-[#1B5E20] uppercase text-xs">
                    <tr>
                      <th className="px-4 py-3">Offer ID</th>
                      <th className="px-4 py-3">Company / Buyer</th>
                      <th className="px-4 py-3">Crop ID</th>
                      <th className="px-4 py-3">Price (KES/kg)</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Moderation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(data.recentOffers || []).map((offer) => (
                      <tr key={offer.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-mono text-xs">{offer.id}</td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900">{offer.companyName}</div>
                          <div className="text-xs text-slate-500">{offer.buyerEmail}</div>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs">{offer.cropId}</td>
                        <td className="px-4 py-3 font-semibold">KES {offer.offeredPricePerKg}</td>
                        <td className="px-4 py-3">
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-800">
                            {offer.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right space-x-1.5">
                          {['Accepted', 'Rejected', 'Pending'].map((st) => (
                            <button
                              key={st}
                              type="button"
                              disabled={busyId === offer.id || offer.status === st}
                              onClick={() => handleOfferStatus(offer.id, st)}
                              className="px-2.5 py-1 rounded text-xs font-semibold border border-slate-200 hover:bg-[#E8F5E9] disabled:opacity-40"
                            >
                              {st}
                            </button>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'buyers' && (
              <div className="bg-white rounded-xl border border-[#C8E6C9] overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#E8F5E9] text-[#1B5E20] uppercase text-xs">
                    <tr>
                      <th className="px-4 py-3">Company</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Verified</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(data.buyers || []).map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-semibold">{b.companyName}</td>
                        <td className="px-4 py-3">{b.email}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                              b.isVerified
                                ? 'bg-green-100 text-green-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {b.isVerified ? 'Verified' : 'Unverified'}
                          </span>
                        </td>
                        <td className="px-4 py-3 uppercase text-xs font-bold">{b.role}</td>
                        <td className="px-4 py-3 text-right space-x-2">
                          <button
                            type="button"
                            disabled={busyId === b.id}
                            onClick={() => handleToggleVerify(b)}
                            className="px-2.5 py-1 rounded text-xs font-semibold border border-slate-200 hover:bg-slate-100"
                          >
                            {b.isVerified ? 'Revoke Verify' : 'Verify'}
                          </button>
                          <button
                            type="button"
                            disabled={busyId === b.id || b.email === buyerEmail}
                            onClick={() =>
                              handleRoleChange(b, b.role === 'admin' ? 'buyer' : 'admin')
                            }
                            className="px-2.5 py-1 rounded text-xs font-semibold bg-[#E8F5E9] text-[#1B5E20] hover:bg-[#C8E6C9] disabled:opacity-40"
                          >
                            {b.role === 'admin' ? 'Demote to Buyer' : 'Promote to Admin'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'crops' && (
              <div className="bg-white rounded-xl border border-[#C8E6C9] overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#E8F5E9] text-[#1B5E20] uppercase text-xs">
                    <tr>
                      <th className="px-4 py-3">Crop</th>
                      <th className="px-4 py-3">Location</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Available (kg)</th>
                      <th className="px-4 py-3">Farmer ID</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(data.recentCrops || []).map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-semibold">{c.cropType}</td>
                        <td className="px-4 py-3">{c.location || '—'}</td>
                        <td className="px-4 py-3">{c.harvestStatus}</td>
                        <td className="px-4 py-3">{c.quantityAvailable}</td>
                        <td className="px-4 py-3 font-mono text-xs">{c.farmerId || '—'}</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            disabled={busyId === c.id}
                            onClick={() => handleDeleteCrop(c.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            <Trash2 size={14} /> Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'farmers' && (
              <div className="bg-white rounded-xl border border-[#C8E6C9] overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#E8F5E9] text-[#1B5E20] uppercase text-xs">
                    <tr>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Phone</th>
                      <th className="px-4 py-3">Location</th>
                      <th className="px-4 py-3">OTP Attempts</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(data.farmers || []).map((f) => (
                      <tr key={f.phone} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-semibold">{f.name}</td>
                        <td className="px-4 py-3 font-mono text-xs">{f.phone}</td>
                        <td className="px-4 py-3">{f.location}</td>
                        <td className="px-4 py-3">{f.otpAttempts}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
