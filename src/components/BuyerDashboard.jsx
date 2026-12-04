import React, { useState, useEffect, useCallback } from 'react';
import { Loader2, User, MapPin, DollarSign, CheckCircle, XCircle } from 'lucide-react';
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

  const filteredOffers = offers.filter((o) => o.status === activeTab);

  return (
    <div className="p-6 max-w-7xl mx-auto">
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
            {filteredOffers.map((item) => (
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
                  <div className="flex items-center text-[#424242]">
                    <MapPin size={18} className="mr-3 text-[#757575]" />
                    <span>Location: {item.location}</span>
                  </div>

                  {item.status === 'Counter' ? (
                    <div className="bg-[#E3F2FD] p-4 rounded-md mt-4 border border-[#BBDEFB]">
                      <div className="flex items-center text-[#1565C0] mb-3">
                        <DollarSign size={18} className="mr-2" />
                        <span className="font-bold">Farmer countered with: KES {item.offeredPricePerKg}/kg</span>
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
                    <div className="flex items-center text-[#424242] bg-[#F1F8E9] p-3 rounded-md mt-4 border border-[#C8E6C9]">
                      <DollarSign size={18} className="mr-2 text-[#2E7D32]" />
                      <span className="font-bold text-[#1B5E20]">Your Bid: KES {item.offeredPricePerKg}/kg</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}