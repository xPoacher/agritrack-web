function normalizeAdminData(data = {}) {
  const buyers = data.buyers || [];
  const farmers = data.farmers || [];
  const crops = data.recentCrops || data.crops || [];
  const offers = data.recentOffers || data.offers || [];
  const counts = data.counts || {};

  const cropById = Object.fromEntries(crops.map((c) => [c.id, c]));
  const totalAccounts = counts.buyers != null || counts.farmers != null
    ? (Number(counts.buyers) || 0) + (Number(counts.farmers) || 0)
    : buyers.length + farmers.length;

  const totalStockKg = crops.reduce(
    (s, c) => s + (Number(c.quantityAvailable ?? c.quantity_available ?? 0) || 0),
    0
  );
  const acceptedValueKes = offers
    .filter((o) => o.status?.startsWith('Accepted'))
    .reduce((s, o) => {
      const kg = Number(o.requestedKg ?? o.quantityKg ?? o.quantity_kg ?? 0) || 0;
      const p = Number(o.offeredPricePerKg ?? o.offered_price_per_kg ?? o.price ?? 0) || 0;
      return s + (kg > 0 ? kg * p : p);
    }, 0);

  return { buyers, farmers, crops, offers, counts, cropById, totalAccounts, totalStockKg, acceptedValueKes };
}

export function exportAdminSystemCsv(data = {}) {
  const { buyers, farmers, crops, offers, cropById, totalAccounts, totalStockKg, acceptedValueKes } =
    normalizeAdminData(data);

  const sections = [
    ['=== AGRITRACK SYSTEM-WIDE SUMMARY ==='],
    ['Metric', 'Value'],
    ['Total Accounts', totalAccounts],
    ['Buyers', buyers.length],
    ['Farmers', farmers.length],
    ['Crop Listings', crops.length],
    ['Total Available Stock (kg)', totalStockKg],
    ['Total Offers', offers.length],
    ['Accepted Trade Value (KES)', acceptedValueKes],
    [],
    ['=== BUYERS ==='],
    ['ID', 'Company', 'Email', 'Role', 'Verified'],
    ...buyers.map((b) => [b.id ?? '', b.companyName ?? '', b.email ?? '', b.role ?? 'buyer', b.isVerified ? 'Yes' : 'No']),
    [],
    ['=== FARMERS ==='],
    ['ID', 'Name', 'Phone', 'Location'],
    ...farmers.map((f) => [f.id ?? '', f.name ?? f.fullName ?? '', f.phone ?? f.phoneNumber ?? '', f.location ?? '']),
    [],
    ['=== CROP INVENTORY ==='],
    ['ID', 'Crop Type', 'Status', 'Available (kg)', 'Expected Yield (kg)', 'Location', 'Farmer ID'],
    ...crops.map((c) => [
      c.id ?? '',
      c.cropType ?? c.crop_type ?? '',
      c.harvestStatus ?? c.harvest_status ?? '',
      c.quantityAvailable ?? c.quantity_available ?? 0,
      c.expectedYield ?? c.expected_yield ?? 0,
      c.location ?? '',
      c.farmerId ?? c.farmer_id ?? '',
    ]),
    [],
    ['=== MARKETPLACE OFFERS ==='],
    ['Offer ID', 'Crop', 'Crop ID', 'Company', 'Buyer Email', 'Reserved (kg)', 'Price/kg (KES)', 'Est. Total (KES)', 'Status'],
    ...offers.map((o) => {
      const crop = cropById[o.cropId ?? o.crop_id] || {};
      const kg = Number(o.requestedKg ?? o.quantityKg ?? o.quantity_kg ?? 0) || 0;
      const rate = Number(o.offeredPricePerKg ?? o.offered_price_per_kg ?? o.price ?? 0) || 0;
      return [
        o.id ?? '',
        crop.cropType ?? crop.crop_type ?? o.cropType ?? 'Unknown Crop',
        o.cropId ?? o.crop_id ?? '',
        o.companyName ?? o.company_name ?? '',
        o.buyerEmail ?? o.buyer_email ?? '',
        kg || 'N/A',
        rate,
        kg > 0 ? kg * rate : rate,
        o.status ?? '',
      ];
    }),
  ];

  const csv = sections
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `AgriTrack_System_Wide_Report_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function printAdminSystemReport(data = {}) {
  const win = window.open('', '_blank', 'width=980,height=740');
  if (!win) return;

  const { buyers, farmers, crops, offers, cropById, totalAccounts, totalStockKg, acceptedValueKes } =
    normalizeAdminData(data);

  win.document.write(`
    <html><head><title>AgriTrack System-Wide Report</title>
    <style>
      body { font-family: Arial, sans-serif; padding: 24px; color: #212121; }
      h1 { color: #1B5E20; margin-bottom: 4px; }
      h3 { color: #1B5E20; margin-top: 20px; margin-bottom: 8px; }
      .meta { color: #666; font-size: 13px; margin-bottom: 18px; }
      .grid { display: flex; gap: 12px; margin-bottom: 20px; }
      .card { border: 1px solid #C8E6C9; border-radius: 6px; padding: 12px; flex: 1; }
      table { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 16px; }
      th, td { border: 1px solid #ddd; padding: 7px; text-align: left; }
      th { background: #1B5E20; color: #fff; }
    </style></head><body>
      <h1>AgriTrack — System-Wide Governance & Supply Chain Report</h1>
      <div class="meta">Generated: ${new Date().toLocaleString()}</div>
      <div class="grid">
        <div class="card"><strong>Accounts:</strong> ${totalAccounts} (${buyers.length} Buyers, ${farmers.length} Farmers)</div>
        <div class="card"><strong>Crop Listings:</strong> ${crops.length} (${totalStockKg.toLocaleString()} kg avail.)</div>
        <div class="card"><strong>Offers:</strong> ${offers.length} (KES ${acceptedValueKes.toLocaleString()} accepted)</div>
      </div>

      <h3>Marketplace Offers</h3>
      <table><thead><tr><th>Crop</th><th>Company</th><th>Buyer</th><th>Reserved (kg)</th><th>Rate (KES/kg)</th><th>Total (KES)</th><th>Status</th></tr></thead><tbody>
        ${offers.map((o) => {
          const crop = cropById[o.cropId ?? o.crop_id] || {};
          const kg = Number(o.requestedKg ?? o.quantityKg ?? o.quantity_kg ?? 0) || 0;
          const rate = Number(o.offeredPricePerKg ?? o.offered_price_per_kg ?? o.price ?? 0) || 0;
          return `<tr>
            <td>${crop.cropType || crop.crop_type || o.cropType || o.cropId || '-'}</td>
            <td>${o.companyName || '-'}</td>
            <td>${o.buyerEmail || '-'}</td>
            <td>${kg > 0 ? `${kg.toLocaleString()} kg` : '-'}</td>
            <td>KES ${rate.toLocaleString()}</td>
            <td>KES ${(kg > 0 ? kg * rate : rate).toLocaleString()}</td>
            <td>${o.status || '-'}</td>
          </tr>`;
        }).join('')}
      </tbody></table>

      <h3>Crop Inventory</h3>
      <table><thead><tr><th>Crop</th><th>Status</th><th>Available (kg)</th><th>Expected Yield (kg)</th><th>Location</th></tr></thead><tbody>
        ${crops.map((c) => `<tr>
          <td>${c.cropType || c.crop_type || '-'}</td>
          <td>${c.harvestStatus || c.harvest_status || '-'}</td>
          <td>${(Number(c.quantityAvailable ?? c.quantity_available ?? 0)).toLocaleString()} kg</td>
          <td>${(Number(c.expectedYield ?? c.expected_yield ?? 0)).toLocaleString()} kg</td>
          <td>${c.location || '-'}</td>
        </tr>`).join('')}
      </tbody></table>

      <h3>Registered Buyers & Farmers</h3>
      <table><thead><tr><th>Type</th><th>Name / Company</th><th>Contact</th><th>Detail</th></tr></thead><tbody>
        ${buyers.map((b) => `<tr><td>Buyer (${b.role || 'buyer'})</td><td>${b.companyName || '-'}</td><td>${b.email || '-'}</td><td>${b.isVerified ? 'Verified' : 'Unverified'}</td></tr>`).join('')}
        ${farmers.map((f) => `<tr><td>Farmer</td><td>${f.name || f.fullName || '-'}</td><td>${f.phone || f.phoneNumber || '-'}</td><td>${f.location || '-'}</td></tr>`).join('')}
      </tbody></table>
    </body></html>
  `);
  win.document.close();
  win.focus();
  win.print();
}
