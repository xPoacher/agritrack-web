import React, { useState } from 'react';
import {
  Phone,
  MessageSquare,
  Lock,
  MapPin,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
} from 'lucide-react';

export default function FarmerDetailsCard({ crop, onUpgradeClick }) {
  const [expanded, setExpanded] = useState(false);

  const name = crop.farmerName || 'Registered Farmer';
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('') || 'F';

  const rateNum = parseInt(String(crop.successRate || '100').replace('%', ''), 10);
  const safeRate = Number.isNaN(rateNum) ? 100 : Math.min(100, Math.max(0, rateNum));
  const rateColor =
    safeRate >= 80 ? 'bg-[#2E7D32]' : safeRate >= 50 ? 'bg-[#F57C00]' : 'bg-red-500';

  const rawPhone = crop.farmerPhone || '';
  const digits = rawPhone.replace(/\D/g, '');
  const waNumber = digits.startsWith('0') ? `254${digits.slice(1)}` : digits;
  const waMsg = encodeURIComponent(
    `Hello ${name}, I saw your ${crop.cropType} listing (${crop.quantityAvailable} kg) on AgriTrack.`
  );

  return (
    <div className="rounded-xl border border-[#C8E6C9] bg-gradient-to-br from-[#F9FBF9] to-[#E8F5E9]/60 p-3.5 transition-all duration-300 hover:shadow-md hover:border-[#66BB6A]">
      {/* Header Row */}
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full flex items-center justify-between gap-2 text-left"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full bg-[#1B5E20] text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-sm">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 font-bold text-sm text-[#1B5E20] truncate">
              <span className="truncate">{name}</span>
              <ShieldCheck size={14} className="text-[#2E7D32] shrink-0" />
            </div>
            <div className="flex items-center gap-1 text-xs text-[#616161] truncate">
              <MapPin size={12} className="shrink-0" />
              <span className="truncate">{crop.location || 'Kenya'}</span>
            </div>
          </div>
        </div>
        <span className="text-[#2E7D32] shrink-0">
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </span>
      </button>

      {/* Dynamic Trade Fulfillment Bar */}
      <div className="mt-3">
        <div className="flex items-center justify-between text-[11px] font-semibold text-[#2E7D32] mb-1">
          <span className="inline-flex items-center gap-1">
            <TrendingUp size={12} /> Trade Fulfillment Rate
          </span>
          <span>{safeRate}%</span>
        </div>
        <div className="w-full h-2 bg-white rounded-full overflow-hidden border border-[#C8E6C9]">
          <div
            className={`h-full ${rateColor} transition-all duration-700 ease-out rounded-full`}
            style={{ width: `${safeRate}%` }}
          />
        </div>
      </div>

      {/* Expandable Contact / Paywall Section */}
      {expanded && (
        <div className="mt-3 pt-3 border-t border-[#C8E6C9]/80 space-y-2 animate-fadeIn">
          {crop.farmerPhone && !crop.contactLocked ? (
            <>
              <div className="text-xs font-mono text-[#1B5E20] bg-white px-2.5 py-1.5 rounded border border-[#C8E6C9]">
                {crop.farmerPhone}
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`tel:${rawPhone}`}
                  className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1B5E20] text-white text-xs font-bold hover:bg-[#2E7D32] transition"
                >
                  <Phone size={12} /> Call
                </a>
                <a
                  href={`sms:${rawPhone}`}
                  className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-white text-[#1B5E20] border border-[#A5D6A7] text-xs font-bold hover:bg-[#E8F5E9] transition"
                >
                  <MessageSquare size={12} /> SMS
                </a>
                <a
                  href={`https://wa.me/${waNumber}?text=${waMsg}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#DCFCE7] text-[#166534] border border-[#86EFAC] text-xs font-bold hover:bg-[#BBF7D0] transition"
                >
                  WhatsApp
                </a>
              </div>
            </>
          ) : (
            <div className="bg-[#FFF3E0] border border-[#FFCC80] rounded-lg p-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-[#E65100]">
                <Lock size={14} className="shrink-0" />
                <span className="font-semibold">Contact hidden — Pro subscribers only</span>
              </div>
              {onUpgradeClick && (
                <button
                  type="button"
                  onClick={onUpgradeClick}
                  className="px-2.5 py-1 rounded bg-[#E65100] text-white text-[11px] font-bold hover:bg-[#F57C00] whitespace-nowrap"
                >
                  Unlock
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
