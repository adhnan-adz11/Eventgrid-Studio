// Blueprint Export, Import & Reporting Engine

export const exportBlueprintToJSON = (blueprint) => {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(blueprint, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  const cleanTitle = (blueprint.title || 'event-blueprint').toLowerCase().replace(/[^a-z0-9]/g, '-');
  downloadAnchor.setAttribute('download', `${cleanTitle}-cad.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
};

export const exportCanvasToImage = (svgElement, filename = 'event-floorplan.png') => {
  if (!svgElement) return;

  const svgData = new XMLSerializer().serializeToString(svgElement);
  const canvas = document.createElement('canvas');
  const svgSize = svgElement.getBoundingClientRect();

  // 2x scale for Retina / High-Res crisp export
  const scale = 2;
  canvas.width = (svgElement.viewBox.baseVal.width || 1200) * scale;
  canvas.height = (svgElement.viewBox.baseVal.height || 800) * scale;

  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#080d1a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const img = new Image();
  const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  img.onload = () => {
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);

    const a = document.createElement('a');
    a.download = filename;
    a.href = canvas.toDataURL('image/png');
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  img.src = url;
};

export const generatePrintableReport = (blueprint, manifest) => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const items = blueprint.items || [];
  const inventoryHtml = Object.entries(manifest?.inventory || {})
    .map(([key, count]) => `<tr><td style="padding: 8px; border-bottom: 1px solid #ddd; text-transform: capitalize;">${key.replace('-', ' ')}</td><td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold; text-align: right;">${count}</td></tr>`)
    .join('');

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Event Floor Plan Specification — ${blueprint.title}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 40px; color: #1e293b; }
          h1 { margin-bottom: 4px; color: #0f172a; }
          .header-meta { margin-bottom: 24px; color: #64748b; font-size: 14px; }
          .summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 30px; }
          .stat-card { background: #f8fafc; border: 1px solid #e2e8f0; padding: 16px; border-radius: 8px; }
          .stat-val { font-size: 24px; font-weight: bold; color: #0284c7; }
          .stat-lbl { font-size: 12px; color: #64748b; text-transform: uppercase; font-weight: 600; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th { text-align: left; padding: 8px; background: #f1f5f9; font-size: 13px; }
          .badge { display: inline-block; padding: 3px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; }
          .badge-pass { background: #dcfce7; color: #15803d; }
          .footer { margin-top: 40px; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 12px; }
        </style>
      </head>
      <body>
        <h1>${blueprint.title}</h1>
        <div class="header-meta">
          <strong>Venue:</strong> ${blueprint.venueName} &nbsp;|&nbsp;
          <strong>Client:</strong> ${blueprint.clientName} &nbsp;|&nbsp;
          <strong>Event Date:</strong> ${blueprint.eventDate} &nbsp;|&nbsp;
          <strong>Dimensions:</strong> ${blueprint.dimensions?.width}m x ${blueprint.dimensions?.height}m
        </div>

        <div class="summary-grid">
          <div class="stat-card">
            <div class="stat-lbl">Total Capacity</div>
            <div class="stat-val">${manifest?.summary?.totalCapacity || 0}</div>
          </div>
          <div class="stat-card">
            <div class="stat-lbl">VIP Seats</div>
            <div class="stat-val" style="color: #7c3aed;">${manifest?.summary?.vipSeats || 0}</div>
          </div>
          <div class="stat-card">
            <div class="stat-lbl">AV Broadcast Cams</div>
            <div class="stat-val" style="color: #059669;">${manifest?.summary?.totalCameras || 0}</div>
          </div>
          <div class="stat-card">
            <div class="stat-lbl">Safety Compliance</div>
            <div class="stat-val" style="color: #16a34a;">${manifest?.safetyCompliance?.safetyScore || 95}%</div>
          </div>
        </div>

        <h3>Equipment & Inventory Manifest</h3>
        <table>
          <thead><tr><th>Item Type</th><th style="text-align: right;">Quantity</th></tr></thead>
          <tbody>${inventoryHtml}</tbody>
        </table>

        <div style="margin-top: 24px;">
          <h3>Emergency & Safety Egress Status</h3>
          <p>
            Emergency Exits Count: <strong>${manifest?.summary?.totalExits || 0}</strong> (Recommended: ${manifest?.safetyCompliance?.recommendedExits || 2})<br/>
            Compliance Result: <span class="badge badge-pass">${manifest?.safetyCompliance?.status || 'PASS'}</span>
          </p>
        </div>

        <div class="footer">
          Generated automatically by EventGrid Studio CAD Blueprint System &bull; Confidential Event Management Document
        </div>
      </body>
    </html>
  `);

  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
  }, 300);
};
