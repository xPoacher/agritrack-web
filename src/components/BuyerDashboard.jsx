import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Loader2,
  User,
  MapPin,
  DollarSign,
  CheckCircle,
  XCircle,
  FileSpreadsheet,
  Printer,
  Scale,
} from 'lucide-react';
import { api } from '../api';

export default function BuyerDashboard({ buyerEmail, buyerToken }) {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Pending');
  const [processing, setProcessing] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get('/sync/buyer/dashboard');
      setOffers(response.data || []);
    } catch (error) {
      console.error('Failed to fetch buyer dashboard:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (buyerToken) {
      fetchDashboardData();
    }
  }, [buyerToken, buyerEmail, fetchDashboardData]);

  const handleCounterResponse = async (offerId, newStatus) => {
    setProcessing(true);
    try {
      await api.post('/sync/offer/respond', { offerId, status: newStatus });
      fetchDashboardData();
    } catch {
      alert('Failed to update offer. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const getOfferKg = (o) => Number(o.requestedKg ?? o.quantityKg ?? o.quantity_kg ?? 0) || 0;
  const getOfferPrice = (o) => Number(o.offeredPricePerKg ?? o.offered_price_per_kg ?? o.price ?? 0) || 0;

  const reportMetrics = useMemo(() => {
    const acceptedOffers = offers.filter((o) => o.status?.startsWith('Accepted'));
    const totalRequestedKg = offers.reduce((sum, o) => sum + getOfferKg(o), 0);
    const procuredKg = acceptedOffers.reduce((sum, o) => sum + getOfferKg(o), 0);
    const committedSpendKes = acceptedOffers.reduce(
      (sum, o) => sum + getOfferKg(o) * getOfferPrice(o),
      0
    );
    const pipelineValueKes = offers.reduce(
      (sum, o) => sum + getOfferKg(o) * getOfferPrice(o),
      0
    );
    return {
      totalOffers: offers.length,
      acceptedCount: acceptedOffers.length,
      totalRequestedKg,
      procuredKg,
      committedSpendKes,
      pipelineValueKes,
    };
  }, [offers]);

  const exportBuyerCsv = () => {
    const headers = [
      'Offer ID',
      'Crop Type',
      'Farmer Contact',
      'Location',
      'Reserved Quantity (kg)',
      'Price Per Kg (KES)',
      'Total Value (KES)',
      'Status',
    ];
    const rows = offers.map((o) => {
      const kg = getOfferKg(o);
      const price = getOfferPrice(o);
      return [
        o.id ?? '',
        o.cropType ?? '',
        o.farmerContact ?? '',
        o.location ?? '',
        kg,
        price,
        kg * price,
        o.status ?? '',
      ];
    });
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `AgriTrack_Buyer_Procurement_Report_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const printBuyerReport = () => {
    const printWin = window.open('', '_blank', 'width=900,height=700');
    if (!printWin) return;
    const rowsHtml = offers
      .map((o) => {
        const kg = getOfferKg(o);
        const price = getOfferPrice(o);
        return `<tr>
          <td>${o.cropType || '-'}</td>
          <td>${o.farmerContact || '-'}</td>
          <td>${o.location || '-'}</td>
          <td>${kg} kg</td>
          <td>KES ${price.toLocaleString()}</td>
          <td>KES ${(kg * price).toLocaleString()}</td>
          <td>${o.status || '-'}</td>
        </tr>`;
      })
      .join('');

    printWin.document.write(`
      <html><head><title>AgriTrack Buyer Procurement Report</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 24px; color: #212121; }
        h1 { color: #1B5E20; margin-bottom: 4px; }
        .meta { color: #666; font-size: 13px; margin-bottom: 18px; }
        .summary { display: flex; gap: 16px; margin-bottom: 20px; }
        .box { border: 1px solid #C8E6C9; padding: 12px; border-radius: 6px; flex: 1; }
        table { width: 100%; border-collapse: collapse; font-size: 13px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background: #1B5E20; color: #fff; }
      </style></head><body>
        <h1>AgriTrack — Buyer Procurement Report</h1>
        <div class="meta">Buyer: ${buyerEmail || 'Verified Buyer'} | Generated: ${new Date().toLocaleString()}</div>
        <div class="summary">
          <div class="box"><strong>Total Offers:</strong> ${reportMetrics.totalOffers}</div>
          <div class="box"><strong>Procured Volume:</strong> ${reportMetrics.procuredKg} kg</div>
          <div class="box"><strong>Committed Spend:</strong> KES ${reportMetrics.committedSpendKes.toLocaleString()}</div>
        </div>
        <table>
          <thead><tr>
            <th>Crop</th><th>Farmer</th><th>Location</th><th>Reserved Qty</th><th>Rate</th><th>Total Value</th><th>Status</th>
          </tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </body></html>
    `);
    printWin.document.close();
    printWin.focus();
    printWin.print();
  };

  const filteredOffers = offers.filter((o) => o.status === activeTab);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="bg-white p-5 rounded-lg shadow-sm border border-[#C8E6C9] mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#1B5E20]">Procurement Report & Summary</h2>
          <p className="text-sm text-[#757575]">
            Procured: <span className="font-bold text-[#2E7D32]">{reportMetrics.procuredKg} kg</span> across{' '}
            <span className="font-bold text-[#2E7D32]">{reportMetrics.acceptedCount}</span> accepted offers •
            Committed Spend:{' '}
            <span className="font-bold text-[#1B5E20]">
              KES {reportMetrics.committedSpendKes.toLocaleString()}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={exportBuyerCsv}
            className="flex items-center gap-2 bg-[#E8F5E9] text-[#1B5E20] border border-[#A5D6A7] px-4 py-2 rounded-lg font-bold text-sm hover:bg-[#C8E6C9]"
          >
            <FileSpreadsheet size={16} /> Export CSV
          </button>
          <button
            onClick={printBuyerReport}
            className="flex items-center gap-2 bg-[#1B5E20] text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-[#2E7D32]"
          >
            <Printer size={16} /> Print / Save PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-[#C8E6C9] text-center">
          <h3 className="text-3xl font-bold text-[#F57C00]">
            {offers.filter((o) => o.status === 'Pending').length}
          </h3>
          <p className="text-[#757575] mt-2 font-medium">Pending</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-[#C8E6C9] text-center">
          <h3 className="text-3xl font-bold text-[#1976D2]">
            {offers.filter((o) => o.status === 'Counter').length}
          </h3>
          <p className="text-[#757575] mt-2 font-medium">Countered</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-[#C8E6C9] text-center">
          <h3 className="text-3xl font-bold text-[#2E7D32]">
            {offers.filter((o) => o.status?.startsWith('Accepted')).length}
          </h3>
          <p className="text-[#757575] mt-2 font-medium">Procured</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-[#C8E6C9] text-center">
          <h3 className="text-3xl font-bold text-[#D32F2F]">
            {offers.filter((o) => o.status?.startsWith('Rejected')).length}
          </h3>
          <p className="text-[#757575] mt-2 font-medium">Rejected</p>
        </div>
      </div>

      <div className="flex bg-white rounded-lg shadow-sm border border-[#C8E6C9] overflow-hidden mb-6">
        {['Pending', 'Counter', 'Accepted', 'Rejected'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-4 text-center font-bold transition-colors ${
              activeTab === tab
                ? 'bg-[#E8F5E9] text-[#2E7D32] border-b-4 border-[#2E7D32]'
                : 'text-[#9E9E9E] hover:bg-[#F5F5F5] border-b-4 border-transparent'
            }`}
          >
            {tab}{' '}
            {offers.filter((o) => o.status?.startsWith(tab)).length > 0 &&
              `(${offers.filter((o) => o.status?.startsWith(tab)).length})`}
          </button>
        ))}
      </div>

      <div className="min-h-[400px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-[#2E7D32]">
            <Loader2 className="animate-spin mb-4" size={40} />
            <p className="font-bold">Loading your offer history...</p>
          </div>
        ) : filteredOffers.length === 0 ? (
          <div className="bg-white rounded-lg border border-[#C8E6C9] p-12 text-center text-[#757575]">
            No {activeTab.toLowerCase()} offers found.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredOffers.map((item) => {
              const kg = getOfferKg(item);
              const price = getOfferPrice(item);

              return (
                <div key={item.id} className="bg-white rounded-lg p-6 shadow-sm border border-[#E8F5E9]">
                  <div className="flex justify-between items-start border-b border-[#F5F5F5] pb-4 mb-4">
                    <h3 className="text-xl font-bold text-[#2E7D32]">🌱 {item.cropType}</h3>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold text-white ${
                        item.status?.startsWith('Accepted')
                          ? 'bg-[#4CAF50]'
                          : item.status?.startsWith('Rejected')
                          ? 'bg-[#F44336]'
                          : item.status === 'Counter'
                          ? 'bg-[#1976D2]'
                          : 'bg-[#FF9800]'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center text-[#424242]">
                      <User size={18} className="mr-3 text-[#757575]" />
                      <span>
                        Farmer: <span className="font-bold">{item.farmerContact}</span>
                      </span>
                    </div>
                    {(() => {
                      const phoneCandidate = item.farmerPhone || item.farmerContact || "";
                      const match = String(phoneCandidate).match(/(\+?254\d{9}|0[17]\d{8})/);
                      const phone = match ? match[0] : "";
                      if (!phone) return null;
                      const digits = phone.replace(/\D/g, "");
                      const waNumber = digits.startsWith("0") ? `254${digits.slice(1)}` : digits;
                      const msg = encodeURIComponent(
                        `Hello, regarding my AgriTrack offer for ${kg || ""} kg of ${item.cropType} at KES ${price}/kg.`
                      );
                      return (
                        <div className="flex flex-wrap items-center gap-2 pl-7 pt-1 text-xs">
                          <a
                            href={`tel:${phone}`}
                            className="px-2.5 py-1 rounded bg-[#E8F5E9] text-[#1B5E20] font-semibold border border-[#A5D6A7] hover:bg-[#C8E6C9]"
                          >
                            Call {phone}
                          </a>
                          <a
                            href={`sms:${phone}?body=${msg}`}
                            className="px-2.5 py-1 rounded bg-[#E3F2FD] text-[#1565C0] font-semibold border border-[#90CAF9] hover:bg-[#BBDEFB]"
                          >
                            SMS
                          </a>
                          <a
                            href={`https://wa.me/${waNumber}?text=${msg}`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2.5 py-1 rounded bg-[#DCFCE7] text-[#166534] font-semibold border border-[#86EFAC] hover:bg-[#BBF7D0]"
                          >
                            WhatsApp
                          </a>
                        </div>
                      );
                    })()}
                    <div className="flex items-center text-[#424242]">
                      <MapPin size={18} className="mr-3 text-[#757575]" />
                      <span>Location: {item.location}</span>
                    </div>
                    <div className="flex items-center text-[#424242]">
                      <Scale size={18} className="mr-3 text-[#757575]" />
                      <span>
                        Reserved Quantity: <span className="font-bold text-[#1B5E20]">{kg} kg</span>
                      </span>
                    </div>

                    {item.status === 'Counter' ? (
                      <div className="bg-[#E3F2FD] p-4 rounded-md mt-4 border border-[#BBDEFB]">
                        <div className="flex items-center text-[#1565C0] mb-3">
                          <DollarSign size={18} className="mr-2" />
                          <span className="font-bold">
                            Farmer countered with: KES {price}/kg ({kg > 0 ? `Total: KES ${(kg * price).toLocaleString()}` : ''})
                          </span>
                        </div>
                        <div className="flex gap-3 mt-2">
                          <button
                            onClick={() => handleCounterResponse(item.id, 'Accepted')}
                            disabled={processing}
                            className="flex-1 bg-[#4CAF50] text-white py-2 rounded font-bold hover:bg-[#388E3C] flex items-center justify-center"
                          >
                            <CheckCircle size={16} className="mr-1" /> Accept
                          </button>
                          <button
                            onClick={() => handleCounterResponse(item.id, 'Rejected')}
                            disabled={processing}
                            className="flex-1 bg-[#F44336] text-white py-2 rounded font-bold hover:bg-[#D32F2F] flex items-center justify-center"
                          >
                            <XCircle size={16} className="mr-1" /> Reject
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between text-[#424242] bg-[#F1F8E9] p-3 rounded-md mt-4 border border-[#C8E6C9]">
                        <div className="flex items-center">
                          <DollarSign size={18} className="mr-2 text-[#2E7D32]" />
                          <span className="font-bold text-[#1B5E20]">Your Bid: KES {price}/kg</span>
                        </div>
                        {kg > 0 && (
                          <span className="text-sm font-bold text-[#2E7D32]">
                            Total: KES {(kg * price).toLocaleString()}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}