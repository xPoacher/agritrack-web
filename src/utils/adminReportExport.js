export function exportAdminSystemCsv(data = {}) {
  const users = data.users || data.buyers || [];
  const crops = data.crops || [];
  const offers = data.offers || [];

  const totalStockKg = crops.reduce(
    (s, c) => s + (Number(c.quantityAvailable ?? c.quantity_available ?? 0) || 0),
    0
  );
  const acceptedValueKes = offers
    .filter((o) => o.status?.startsWith('Accepted'))
    .reduce((s, o) => {
      const kg = Number(o.requestedKg ?? o.quantityKg ?? o.quantity_kg ?? 0) || 0;
      const p = Number(o.offeredPricePerKg ?? o.offered_price_per_kg ?? o.price ?? 0) || 0;
      return s + kg * p;
    }, 0);

  const sections = [
    ['=== AGRITRACK SYSTEM-WIDE SUMMARY ==='],
    ['Metric', 'Value'],
    ['Total Accounts', users.length],
    ['Total Crop Listings', crops.length],
    ['Total Available Stock (kg)', totalStockKg],
    ['Total Offers', offers.length],
    ['Accepted Trade Value (KES)', acceptedValueKes],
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
    ['ID', 'Crop ID', 'Buyer Email', 'Company', 'Reserved (kg)', 'Price/kg (KES)', 'Status'],
    ...offers.map((o) => [
      o.id ?? '',
      o.cropId ?? o.crop_id ?? '',
      o.buyerEmail ?? o.buyer_email ?? '',
      o.companyName ?? o.company_name ?? '',
      o.requestedKg ?? o.quantityKg ?? o.quantity_kg ?? 0,
      o.offeredPricePerKg ?? o.offered_price_per_kg ?? o.price ?? 0,
      o.status ?? '',
    ]),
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
  const win = window.open('', '_blank', 'width=960,height=720');
  if (!win) return;

  const users = data.users || data.buyers || [];
  const crops = data.crops || [];
  const offers = data.offers || [];

  const totalStockKg = crops.reduce(
    (s, c) => s + (Number(c.quantityAvailable ?? c.quantity_available ?? 0) || 0),
    0
  );
  const acceptedValueKes = offers
    .filter((o) => o.status?.startsWith('Accepted'))
    .reduce((s, o) => {
      const kg = Number(o.requestedKg ?? o.quantityKg ?? o.quantity_kg ?? 0) || 0;
      const p = Number(o.offeredPricePerKg ?? o.offered_price_per_kg ?? o.price ?? 0) || 0;
      return s + kg * p;
    }, 0);

  win.document.write(`
    <html><head><title>AgriTrack System-Wide Report</title>
    <style>
      body { font-family: Arial, sans-serif; padding: 24px; color: #212121; }
      h1 { color: #1B5E20; margin-bottom: 4px; }
      .meta { color: #666; font-size: 13px; margin-bottom: 18px; }
      .grid { display: flex; gap: 12px; margin-bottom: 20px; }
      .card { border: 1px solid #C8E6C9; border-radius: 6px; padding: 12px; flex: 1; }
      table { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 20px; }
      th, td { border: 1px solid #ddd; padding: 7px; text-align: left; }
      th { background: #1B5E20; color: #fff; }
    </style></head><body>
      <h1>AgriTrack — System-Wide Governance & Supply Chain Report</h1>
      <div class="meta">Generated: ${new Date().toLocaleString()}</div>
      <div class="grid">
        <div class="card"><strong>Accounts:</strong> ${users.length}</div>
        <div class="card"><strong>Crop Listings:</strong> ${crops.length} (${totalStockKg} kg avail.)</div>
        <div class="card"><strong>Offers:</strong> ${offers.length} (KES ${acceptedValueKes.toLocaleString()} accepted)</div>
      </div>
      <h3>Crop Inventory</h3>
      <table><thead><tr><th>Crop</th><th>Status</th><th>Available (kg)</th><th>Location</th></tr></thead><tbody>
        ${crops
          .map(
            (c) =>
              `<tr><td>${c.cropType || c.crop_type || '-'}</td><td>${
                c.harvestStatus || c.harvest_status || '-'
              }</td><td>${c.quantityAvailable ?? c.quantity_available ?? 0} kg</td><td>${
                c.location || '-'
              }</td></tr>`
          )
          .join('')}
      </tbody></table>
      <h3>Marketplace Offers</h3>
      <table><thead><tr><th>Buyer</th><th>Company</th><th>Reserved (kg)</th><th>Rate (KES/kg)</th><th>Status</th></tr></thead><tbody>
        ${offers
          .map(
            (o) =>
              `<tr><td>${o.buyerEmail || o.buyer_email || '-'}</td><td>${
                o.companyName || o.company_name || '-'
              }</td><td>${o.requestedKg ?? o.quantityKg ?? o.quantity_kg ?? 0} kg</td><td>KES ${
                o.offeredPricePerKg ?? o.offered_price_per_kg ?? o.price ?? 0
              }</td><td>${o.status || '-'}</td></tr>`
          )
          .join('')}
      </tbody></table>
    </body></html>
  `);
  win.document.close();
  win.focus();
  win.print();
}
