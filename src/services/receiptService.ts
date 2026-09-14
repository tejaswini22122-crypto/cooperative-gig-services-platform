import { Booking } from '../types';

export const receiptService = {
  /**
   * Retrieves or computes a valid transaction identifier for the booking
   */
  getTransactionId(booking: Booking): string {
    if (booking.transactionId) {
      return booking.transactionId;
    }
    const cleanCode = (booking.bookingCode || booking.id || '').replace(/[^0-9]/g, '').slice(-6) || '884920';
    if (booking.paymentStatus === 'paid_online') {
      return `TXN-COOP-${cleanCode}`;
    }
    if (booking.paymentStatus === 'cash_on_delivery' || booking.paymentMethod === 'Cash') {
      return `CASH-COOP-${cleanCode}`;
    }
    return 'PENDING-SETTLEMENT';
  },

  /**
   * Returns a clean human-readable payment status label
   */
  getPaymentStatusLabel(booking: Booking): string {
    switch (booking.paymentStatus) {
      case 'paid_online':
        return 'Paid Online (Escrow Cleared)';
      case 'cash_on_delivery':
        return 'Paid via Cash (Direct Settlement)';
      default:
        return 'Pending Settlement';
    }
  },

  /**
   * Generates a self-contained, professional, print-ready HTML receipt string
   */
  generateReceiptHtml(booking: Booking): string {
    const txnId = this.getTransactionId(booking);
    const paymentStatusLabel = this.getPaymentStatusLabel(booking);
    const subServicesList = booking.subServices && booking.subServices.length > 0
      ? booking.subServices.join(', ')
      : booking.subService;
    
    const isEmergency = Boolean(
      booking.isEmergency ||
      booking.bookingCode?.startsWith('EMERGENCY') ||
      booking.instructions?.includes('[EMERGENCY')
    );

    const formattedDate = booking.timeline?.completedAt 
      ? new Date(booking.timeline.completedAt).toLocaleDateString('en-IN', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })
      : new Date().toLocaleDateString('en-IN', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Receipt - ${booking.bookingCode}</title>
  <style>
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      background-color: #f8fafc;
      color: #1e293b;
      padding: 24px;
      font-size: 13px;
      line-height: 1.5;
    }
    .receipt-container {
      max-width: 680px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      padding: 32px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    }
    .no-print {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      padding: 12px 16px;
      background: #f1f5f9;
      border-radius: 12px;
      border: 1px solid #cbd5e1;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 8px 16px;
      font-size: 12px;
      font-weight: 700;
      border-radius: 8px;
      cursor: pointer;
      border: none;
      transition: all 0.2s;
    }
    .btn-print {
      background: #047857;
      color: #ffffff;
    }
    .btn-print:hover {
      background: #065f46;
    }
    .btn-close {
      background: #e2e8f0;
      color: #334155;
    }
    .btn-close:hover {
      background: #cbd5e1;
    }
    .header {
      border-bottom: 2px solid #0f766e;
      padding-bottom: 16px;
      margin-bottom: 24px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .brand-title {
      font-size: 20px;
      font-weight: 900;
      color: #047857;
      letter-spacing: -0.5px;
    }
    .brand-subtitle {
      font-size: 11px;
      font-weight: 600;
      color: #475569;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-top: 2px;
    }
    .badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 9999px;
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .badge-emergency {
      background: #ffe4e6;
      color: #9f1239;
      border: 1px solid #fecdd3;
    }
    .badge-coop {
      background: #d1fae5;
      color: #065f46;
      border: 1px solid #a7f3d0;
    }
    .invoice-meta {
      text-align: right;
    }
    .invoice-title {
      font-size: 15px;
      font-weight: 800;
      color: #0f172a;
    }
    .invoice-code {
      font-family: monospace;
      font-weight: 700;
      color: #047857;
      font-size: 13px;
      margin-top: 2px;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 24px;
    }
    .card {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 14px;
    }
    .card-title {
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      color: #64748b;
      letter-spacing: 0.5px;
      margin-bottom: 8px;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 4px;
    }
    .card p {
      font-size: 12px;
      color: #334155;
      margin-bottom: 3px;
    }
    .card p strong {
      color: #0f172a;
    }
    .table-section {
      margin-bottom: 24px;
    }
    .table-section h4 {
      font-size: 12px;
      font-weight: 800;
      text-transform: uppercase;
      color: #475569;
      letter-spacing: 0.5px;
      margin-bottom: 8px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
    }
    th {
      background: #f1f5f9;
      text-align: left;
      padding: 10px 12px;
      font-weight: 700;
      color: #334155;
      border-top: 1px solid #cbd5e1;
      border-bottom: 1px solid #cbd5e1;
    }
    th.text-right, td.text-right {
      text-align: right;
    }
    td {
      padding: 10px 12px;
      border-bottom: 1px solid #e2e8f0;
      color: #334155;
    }
    tr.total-row td {
      border-top: 2px solid #cbd5e1;
      border-bottom: 2px solid #cbd5e1;
      font-size: 14px;
      font-weight: 900;
      color: #0f172a;
      background: #f8fafc;
    }
    .status-banner {
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-radius: 12px;
      padding: 14px;
      margin-bottom: 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .status-left {
      display: flex;
      flex-direction: column;
    }
    .status-title {
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      color: #166534;
      letter-spacing: 0.5px;
    }
    .status-value {
      font-size: 14px;
      font-weight: 800;
      color: #14532d;
      margin-top: 2px;
    }
    .txn-info {
      text-align: right;
    }
    .txn-id {
      font-family: monospace;
      font-weight: 700;
      font-size: 12px;
      color: #166534;
    }
    .footer {
      border-top: 1px solid #e2e8f0;
      padding-top: 16px;
      text-align: center;
      font-size: 11px;
      color: #64748b;
      line-height: 1.6;
    }
    .footer strong {
      color: #047857;
    }

    @media print {
      body {
        background: #ffffff;
        padding: 0;
        font-size: 12px;
      }
      .receipt-container {
        border: none;
        box-shadow: none;
        padding: 0;
        max-width: 100%;
      }
      .no-print {
        display: none !important;
      }
    }
  </style>
</head>
<body>
  <div class="receipt-container">
    <!-- Non-printable Top Bar -->
    <div class="no-print">
      <div>
        <strong>Co-op Connect Official Receipt</strong>
        <span style="font-size: 11px; color: #64748b; margin-left: 8px;">Print or Save as PDF</span>
      </div>
      <div style="display: flex; gap: 8px;">
        <button class="btn btn-print" onclick="window.print()">🖨️ Print / Save as PDF</button>
        <button class="btn btn-close" onclick="window.close()">✕ Close Window</button>
      </div>
    </div>

    <!-- Header -->
    <div class="header">
      <div>
        <div class="brand-title">🏛️ Co-op Connect</div>
        <div class="brand-subtitle">Karnataka Labour & Artisans Cooperative Federation</div>
        <div style="margin-top: 6px;">
          <span class="badge ${isEmergency ? 'badge-emergency' : 'badge-coop'}">
            ${isEmergency ? '⚡ Emergency Priority Dispatch (30-Min SLA)' : '✓ Verified Cooperative Service'}
          </span>
        </div>
      </div>
      <div class="invoice-meta">
        <div class="invoice-title">SERVICE RECEIPT / INVOICE</div>
        <div class="invoice-code">${booking.bookingCode}</div>
        <div style="font-size: 11px; color: #64748b; margin-top: 4px;">Issued: ${formattedDate}</div>
      </div>
    </div>

    <!-- Customer & Worker Details Grid -->
    <div class="grid-2">
      <div class="card">
        <div class="card-title">Customer Details</div>
        <p><strong>Name:</strong> ${booking.customerName}</p>
        <p><strong>Phone:</strong> ${booking.customerPhone}</p>
        <p><strong>Address:</strong> ${booking.customerAddress}</p>
        <p><strong>City:</strong> ${booking.city}</p>
      </div>

      <div class="card">
        <div class="card-title">Assigned Cooperative Artisan</div>
        <p><strong>Worker:</strong> ${booking.workerName}</p>
        <p><strong>Contact:</strong> ${booking.workerPhone}</p>
        <p><strong>Cooperative:</strong> ${booking.cooperativeSociety || 'South Bengaluru Labour & Artisans Cooperative'}</p>
        <p><strong>Worker ID:</strong> ${booking.workerId}</p>
      </div>
    </div>

    <!-- Service Information -->
    <div class="card" style="margin-bottom: 24px;">
      <div class="card-title">Service & Schedule Details</div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
        <div>
          <p><strong>Primary Service:</strong> ${booking.serviceName}</p>
          <p><strong>Tasks / Issue:</strong> ${subServicesList}</p>
        </div>
        <div>
          <p><strong>Scheduled Slot:</strong> ${booking.bookingDate} (${booking.timeSlot})</p>
          <p><strong>Service Status:</strong> <span style="font-weight: 700; color: #047857; text-transform: uppercase;">${booking.status}</span></p>
        </div>
      </div>
    </div>

    <!-- Financial Breakdown Table -->
    <div class="table-section">
      <h4>Transparent Cooperative Tariff Breakdown</h4>
      <table>
        <thead>
          <tr>
            <th>Description</th>
            <th class="text-right">Rate / Basis</th>
            <th class="text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <strong>Base Labour Charges</strong>
              <div style="font-size: 11px; color: #64748b;">Floor tariff standard • 100% credited to artisan</div>
            </td>
            <td class="text-right">${booking.pricing?.estimatedHours || 1.5} hrs</td>
            <td class="text-right">₹${booking.pricing?.baseLabour || 250}</td>
          </tr>
          ${booking.pricing?.materialEstimated ? `
          <tr>
            <td>
              <strong>Consumables / Replacement Materials</strong>
              <div style="font-size: 11px; color: #64748b;">Cooperative approved spare parts</div>
            </td>
            <td class="text-right">Actual</td>
            <td class="text-right">₹${booking.pricing.materialEstimated}</td>
          </tr>` : ''}
          <tr>
            <td>
              <strong>Cooperative Worker Welfare Fund</strong>
              <div style="font-size: 11px; color: #64748b;">Health insurance, pension & emergency assistance pool</div>
            </td>
            <td class="text-right">Co-op Cess</td>
            <td class="text-right">₹${booking.pricing?.cooperativeWelfareFund || 15}</td>
          </tr>
          ${isEmergency && booking.pricing?.emergencyReserve ? `
          <tr>
            <td>
              <strong>Emergency Rapid Dispatch Reserve</strong>
              <div style="font-size: 11px; color: #64748b;">Priority SLA standby and expedited dispatch contingency</div>
            </td>
            <td class="text-right">Priority</td>
            <td class="text-right">₹${booking.pricing.emergencyReserve}</td>
          </tr>` : ''}
          <tr>
            <td>
              <strong>Private Middleman Commission</strong>
              <div style="font-size: 11px; color: #047857; font-weight: 600;">Zero extraction • 100% Public Digital Infrastructure</div>
            </td>
            <td class="text-right">0%</td>
            <td class="text-right" style="color: #047857; font-weight: 700;">₹0.00</td>
          </tr>
          <tr class="total-row">
            <td><strong>TOTAL SETTLED AMOUNT</strong></td>
            <td class="text-right">INR</td>
            <td class="text-right">₹${booking.pricing?.total || 280}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Settlement & Transaction Details -->
    <div class="status-banner">
      <div class="status-left">
        <span class="status-title">Settlement Record</span>
        <span class="status-value">${paymentStatusLabel}</span>
        <span style="font-size: 11px; color: #4b5563; margin-top: 2px;">Payment Method: <strong>${booking.paymentMethod || 'UPI'}</strong></span>
      </div>
      <div class="txn-info">
        <div style="font-size: 10px; font-weight: 800; color: #475569; text-transform: uppercase;">Transaction Reference</div>
        <div class="txn-id">${txnId}</div>
        <div style="font-size: 10px; color: #64748b; margin-top: 2px;">Status: <strong>${booking.status.toUpperCase()}</strong></div>
      </div>
    </div>

    <!-- Cooperative Certification Footer -->
    <div class="footer">
      <p><strong>Karnataka State Cooperative Societies Act, 1959</strong> • Registered Public Cooperative Grid</p>
      <p>This digital receipt serves as an authentic record of service and fair floor wage payment under the Co-op Connect framework.</p>
      <p style="margin-top: 4px; font-size: 10px; color: #94a3b8;">Floor wage protected • Zero predatory surge • Verified artisan safety standard</p>
    </div>
  </div>
</body>
</html>`;
  },

  /**
   * Opens the printable receipt in a new popup window or prints via current window
   */
  printReceipt(booking: Booking): void {
    const html = this.generateReceiptHtml(booking);
    const printWindow = window.open('', '_blank', 'width=750,height=850,menubar=no,toolbar=no,location=no');
    
    if (printWindow) {
      printWindow.document.open();
      printWindow.document.write(html);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        try {
          printWindow.print();
        } catch (err) {
          console.warn('[receiptService] Popup print error, fallback to window.print', err);
        }
      }, 300);
    } else {
      // Fallback if popup blocked
      const frame = document.createElement('iframe');
      frame.style.position = 'fixed';
      frame.style.right = '0';
      frame.style.bottom = '0';
      frame.style.width = '0';
      frame.style.height = '0';
      frame.style.border = '0';
      document.body.appendChild(frame);

      const frameDoc = frame.contentWindow?.document || frame.contentDocument;
      if (frameDoc) {
        frameDoc.open();
        frameDoc.write(html);
        frameDoc.close();
        frame.contentWindow?.focus();
        frame.contentWindow?.print();
      }
      setTimeout(() => {
        document.body.removeChild(frame);
      }, 2000);
    }
  },

  /**
   * Generates and triggers downloading of the self-contained HTML receipt file
   */
  downloadReceipt(booking: Booking): void {
    const html = this.generateReceiptHtml(booking);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Receipt-${booking.bookingCode || booking.id}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
};
