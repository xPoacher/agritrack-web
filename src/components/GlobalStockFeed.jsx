import React, { useState, useEffect } from 'react';
import { Search, MapPin, Package, Sprout, TrendingUp, CheckCircle, X } from 'lucide-react';
import { api } from '../api';
import HarvestTimeline from './HarvestTimeline';

const GlobalStockFeed = ({ buyerEmail, buyerToken, companyName }) => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [harvestFrom, setHarvestFrom] = useState('');
  const [harvestTo, setHarvestTo] = useState('');

  const [procuredModal, setProcuredModal] = useState(null);
  const [bidPrice, setBidPrice] = useState('');
  const [requestedKg, setRequestedKg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const fetchInventory = async () => {
      setLoading(true);
      try {
        const response = await api.get('/sync/marketplace', {
          params: {
            ...(harvestFrom ? { harvestFrom } : {}),
            ...(harvestTo ? { harvestTo } : {}),
          },
        });
        setInventory(response.data || []);
        setError(null);
      } catch (err) {
        console.error('Error fetching inventory:', err);
        setError('Failed to connect to the marketplace server.');
      } finally {
        setLoading(false);
      }
    };

    if (buyerToken) fetchInventory();
  }, [buyerToken, harvestFrom, harvestTo]);

  const getAvailableKg = (crop) => {
    if (!crop) return 0;
    const raw =
      crop.harvestStatus === 'Harvested'
        ? crop.quantityAvailable ?? crop.expectedYield ?? 0
        : crop.expectedYield ?? crop.quantityAvailable ?? 0;
    return Math.max(0, Number(raw) || 0);
  };

  const handleProcure = (crop) => {
    const maxKg = getAvailableKg(crop);
    setProcuredModal(crop);
    setBidPrice('');
    setRequestedKg(maxKg > 0 ? String(Math.min(10, maxKg)) : '');
    setSuccessMessage('');
  };

  const submitOffer = async () => {
    const maxKg = getAvailableKg(procuredModal);
    const numericPrice = Number(bidPrice);
    const numericKg = Number(requestedKg);

    if (maxKg <= 0) {
      alert('This crop batch currently has 0 kg available to reserve.');
      return;
    }
    if (!requestedKg || Number.isNaN(numericKg) || numericKg <= 0) {
      alert('Please enter a valid quantity in kg greater than 0.');
      return;
    }
    if (numericKg > maxKg) {
      alert(`Requested quantity (${numericKg} kg) exceeds available stock (${maxKg} kg).`);
      return;
    }
    if (!bidPrice || Number.isNaN(numericPrice) || numericPrice <= 0) {
      alert('Please enter a valid price per kg greater than 0.');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post('/sync/offer', {
        cropId: procuredModal.id,
        price: numericPrice,
        requestedKg: numericKg,
        quantityKg: numericKg,
        buyerEmail,
        companyName,
      });

      setSuccessMessage(
        `Offer for ${numericKg} kg at KES ${numericPrice}/kg (Total: KES ${(numericKg * numericPrice).toLocaleString()}) sent!`
      );
      setTimeout(() => setProcuredModal(null), 2000);
    } catch (err) {
      console.error('Error submitting offer:', err);
      const backendMsg =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to submit offer. Please try again.';
      alert(Array.isArray(backendMsg) ? backendMsg.join(', ') : backendMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredInventory = inventory.filter(
    (crop) =>
      crop.cropType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      crop.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      crop.farmerName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className="p-10 text-center text-[#1B5E20] font-bold">Loading live marketplace data...</div>;
  }
  if (error) {
    return <div className="p-10 text-center text-red-600 font-bold">{error}</div>;
  }

  const modalAvailableKg = getAvailableKg(procuredModal);
  const estimatedTotalKes = (Number(requestedKg) || 0) * (Number(bidPrice) || 0);

  return (
    <div className="p-6 font-sans">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-[#C8E6C9] mb-8 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[#1B5E20]">AgriTrack Marketplace</h1>
            <p className="text-[#757575] mt-1">
              Direct-to-buyer agricultural feed powered by live cloud synchronization.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <div className="relative flex-1 min-w-[210px]">
              <input
                type="text"
                placeholder="Search crops, regions, or farmers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-[#A5D6A7] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E7D32] bg-white text-[#424242]"
              />
              <Search className="absolute left-3 top-2.5 text-[#757575]" size={20} />
            </div>

            <input
              type="date"
              value={harvestFrom}
              onChange={(e) => setHarvestFrom(e.target.value)}
              title="Harvest From"
              className="border border-[#A5D6A7] rounded-lg px-3 py-2 bg-white text-[#424242] text-sm"
            />
            <input
              type="date"
              value={harvestTo}
              onChange={(e) => setHarvestTo(e.target.value)}
              title="Harvest To"
              className="border border-[#A5D6A7] rounded-lg px-3 py-2 bg-white text-[#424242] text-sm"
            />
          </div>
        </div>

        <HarvestTimeline crops={filteredInventory} />

        {filteredInventory.length === 0 ? (
          <div className="text-center p-12 bg-white rounded-lg shadow-sm border border-[#C8E6C9]">
            <p className="text-[#757575]">No active crop batches match your search or date criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredInventory.map((crop) => {
              const availKg = getAvailableKg(crop);
              const outOfStock = availKg <= 0;

              return (
                <div
                  key={crop.id}
                  className="bg-white rounded-lg shadow-sm border border-[#C8E6C9] p-6 hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <h2 className="text-xl font-bold text-[#1B5E20]">{crop.cropType}</h2>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          outOfStock
                            ? 'bg-red-100 text-red-700'
                            : crop.harvestStatus === 'Harvested'
                            ? 'bg-[#E8F5E9] text-[#2E7D32]'
                            : 'bg-[#FFF3E0] text-[#F57C00]'
                        }`}
                      >
                        {outOfStock ? 'Out of Stock' : crop.harvestStatus}
                      </span>
                    </div>

                    <div className="space-y-3 mb-6">
                      <div className="flex items-center text-[#424242]">
                        <Package size={18} className="mr-3 text-[#757575]" />
                        <span>
                          <span className="font-semibold text-[#1B5E20]">{availKg} kg</span>
                          <span className="text-sm ml-1 text-[#757575]">
                            {crop.harvestStatus === 'Harvested' ? 'Available' : 'Expected'}
                          </span>
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[#424242]">
                        <div className="flex items-center">
                          <MapPin size={18} className="mr-3 text-[#757575]" />
                          <span>{crop.location || 'Nyeri Central Ward'}</span>
                        </div>
                        <a
                          className="text-xs text-[#1976D2] underline"
                          target="_blank"
                          rel="noreferrer"
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            crop.location || 'Nyeri'
                          )}`}
                        >
                          View on map
                        </a>
                      </div>

                      {crop.estimatedHarvestDate && (
                        <div className="text-sm text-[#424242]">
                          Expected harvest:{' '}
                          <span className="font-semibold">
                            {new Date(Number(crop.estimatedHarvestDate)).toLocaleDateString('en-KE')}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center text-[#424242]">
                        <Sprout size={18} className="mr-3 text-[#757575]" />
                        <span>
                          Farmer: <span className="font-medium">{crop.farmerName || crop.farmerId}</span>
                        </span>
                      </div>

                      {(crop.farmerPhone || /^(\+?254|0[17])\d{8}$/.test(String(crop.farmerId || "").trim())) && (() => {
                        const rawPhone = String(crop.farmerPhone || crop.farmerId).trim();
                        const digits = rawPhone.replace(/\D/g, "");
                        const waNumber = digits.startsWith("0") ? `254${digits.slice(1)}` : digits;
                        const msg = encodeURIComponent(
                          `Hello ${crop.farmerName || "Farmer"}, I am contacting you via AgriTrack regarding your ${crop.cropType} (${availKg} kg) in ${crop.location || "Nyeri"}.`
                        );
                        return (
                          <div className="flex flex-wrap items-center gap-2 pl-7 pt-1 text-xs">
                            <a
                              href={`tel:${rawPhone}`}
                              className="px-2.5 py-1 rounded bg-[#E8F5E9] text-[#1B5E20] font-semibold border border-[#A5D6A7] hover:bg-[#C8E6C9]"
                            >
                              Call ({rawPhone})
                            </a>
                            <a
                              href={`sms:${rawPhone}?body=${msg}`}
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

                      <div className="flex items-center text-[#2E7D32] font-semibold text-sm bg-[#E8F5E9] p-2 rounded border border-[#C8E6C9] mt-2">
                        <TrendingUp size={16} className="mr-2" />
                        <span>Fulfillment Rate: {crop.successRate || 'Pending'}</span>
                      </div>

                      {crop.topBid && (
                        <div className="text-sm text-[#F57C00] font-medium mt-1">
                          Top active bid: KES {crop.topBid}/kg
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleProcure(crop)}
                    disabled={outOfStock}
                    className={`w-full py-2.5 rounded-lg font-bold transition-colors mt-4 flex justify-center items-center ${
                      outOfStock
                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                        : crop.harvestStatus === 'Harvested'
                        ? 'bg-[#2E7D32] hover:bg-[#1B5E20] text-white'
                        : 'bg-[#795548] hover:bg-[#5D4037] text-white'
                    }`}
                  >
                    {outOfStock
                      ? 'Unavailable (0 kg)'
                      : crop.harvestStatus === 'Harvested'
                      ? 'Submit Procurement Bid'
                      : 'Reserve Future Yield'}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {procuredModal && (
          <div className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl p-6 max-w-md w-full border border-[#C8E6C9] shadow-2xl">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="text-[#2E7D32]" size={28} />
                  <h3 className="text-xl font-bold text-[#1B5E20]">Submit Offer</h3>
                </div>
                <button onClick={() => setProcuredModal(null)} className="text-[#757575] hover:text-[#424242]">
                  <X size={24} />
                </button>
              </div>

              {successMessage ? (
                <div className="bg-[#E8F5E9] p-4 rounded-lg mb-6 border border-[#4CAF50] text-[#2E7D32] font-bold text-center">
                  {successMessage}
                </div>
              ) : (
                <>
                  <div className="bg-[#F1F8E9] p-4 rounded-lg mb-4 border border-[#C8E6C9]">
                    <p className="text-[#424242]">
                      Available Pool:{' '}
                      <span className="font-bold text-[#1B5E20]">{modalAvailableKg} kg</span> of{' '}
                      <span className="font-bold text-[#1B5E20]">{procuredModal.cropType}</span>
                    </p>
                    <p className="text-sm text-[#757575] mt-1">
                      Farmer: {procuredModal.farmerName || procuredModal.farmerId}
                    </p>
                  </div>

                  <div className="mb-4">
                    <label className="block text-[#424242] text-sm font-bold mb-2">
                      Quantity to Reserve / Procure (kg) — Max {modalAvailableKg} kg
                    </label>
                    <input
                      type="number"
                      min="0.1"
                      step="any"
                      max={modalAvailableKg}
                      value={requestedKg}
                      onChange={(e) => setRequestedKg(e.target.value)}
                      placeholder={`e.g. ${Math.min(50, modalAvailableKg || 10)}`}
                      className="w-full px-4 py-2 border border-[#ccc] rounded-lg focus:outline-none focus:border-[#2E7D32]"
                    />
                  </div>

                  <div className="mb-4">
                    <label className="block text-[#424242] text-sm font-bold mb-2">
                      Your Offer Price (KES per kg)
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="any"
                      value={bidPrice}
                      onChange={(e) => setBidPrice(e.target.value)}
                      placeholder="e.g. 50"
                      className="w-full px-4 py-2 border border-[#ccc] rounded-lg focus:outline-none focus:border-[#2E7D32]"
                    />
                  </div>

                  <div className="bg-[#FAFAFA] border border-[#E0E0E0] rounded-lg p-3 mb-6 flex justify-between items-center text-sm">
                    <span className="text-[#616161] font-medium">Estimated Offer Value:</span>
                    <span className="font-bold text-[#1B5E20] text-base">
                      KES {estimatedTotalKes.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setProcuredModal(null)}
                      className="flex-1 bg-[#ECEFF1] text-[#455A64] py-3 rounded-lg font-bold hover:bg-[#CFD8DC] transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={submitOffer}
                      disabled={isSubmitting || modalAvailableKg <= 0}
                      className="flex-1 bg-[#2E7D32] text-white py-3 rounded-lg font-bold hover:bg-[#1B5E20] transition-colors disabled:opacity-50"
                    >
                      {isSubmitting ? 'Sending...' : 'Send Offer'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GlobalStockFeed;