import React from 'react';
import { Calendar } from 'lucide-react';

export default function HarvestTimeline({ crops }) {
  const scheduled = crops.filter((c) => c.datePlanted && c.estimatedHarvestDate);
  if (scheduled.length === 0) return null;

  const minDate = Math.min(...scheduled.map((c) => Number(c.datePlanted)));
  const maxDate = Math.max(...scheduled.map((c) => Number(c.estimatedHarvestDate)));
  const span = Math.max(maxDate - minDate, 86400000);

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-[#C8E6C9] mb-8">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="text-[#2E7D32]" size={20} />
        <h2 className="text-lg font-bold text-[#1B5E20]">Crop Cycle &amp; Harvest Timeline</h2>
      </div>
      <div className="space-y-3">
        {scheduled.map((crop) => {
          const start = Number(crop.datePlanted);
          const end = Math.max(Number(crop.estimatedHarvestDate), start + 86400000);
          const leftPct = Math.max(0, Math.min(95, ((start - minDate) / span) * 100));
          const widthPct = Math.max(5, Math.min(100 - leftPct, ((end - start) / span) * 100));

          return (
            <div key={crop.id} className="text-sm">
              <div className="flex justify-between text-[#424242] mb-1">
                <span className="font-semibold">{crop.cropType} ({crop.location || 'Farm'})</span>
                <span className="text-xs text-[#757575]">
                  {new Date(start).toLocaleDateString('en-KE')} → {new Date(end).toLocaleDateString('en-KE')}
                </span>
              </div>
              <div className="w-full bg-[#F1F8E9] h-3 rounded-full overflow-hidden relative">
                <div
                  style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                  className={`absolute top-0 bottom-0 rounded-full ${
                    crop.harvestStatus === 'Harvested' ? 'bg-[#2E7D32]' : 'bg-[#F57C00]'
                  }`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}