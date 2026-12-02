/**
 * Official Letterhead Receipt Generator
 * Kolar Sringeri SriShankara Mutt
 * Branch of Dakshinamnaya Sringeri Sri Sharada Peetham
 * Supports single-page A5 (compact) and A4 (full) print layouts.
 */

import { TEMPLE_INFO, BANK_DETAILS } from '../config/templeConfig';

function escapeHtml(val) {
  if (val === null || val === undefined) return '';
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Convert integer/float to Indian currency words
export function numberToIndianWords(num) {
  const n = Math.floor(Number(num) || 0);
  if (n === 0) return 'Zero Rupees Only';

  const single = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function convertTwoDigits(v) {
    if (v < 10) return single[v];
    if (v >= 10 && v < 20) return teens[v - 10];
    return tens[Math.floor(v / 10)] + (v % 10 !== 0 ? ' ' + single[v % 10] : '');
  }

  function convertThreeDigits(v) {
    const hundred = Math.floor(v / 100);
    const remainder = v % 100;
    let res = '';
    if (hundred > 0) res += single[hundred] + ' Hundred';
    if (remainder > 0) res += (res ? ' ' : '') + convertTwoDigits(remainder);
    return res;
  }

  let words = '';
  const crore = Math.floor(n / 10000000);
  const remCrore = n % 10000000;
  const lakh = Math.floor(remCrore / 100000);
  const remLakh = remCrore % 100000;
  const thousand = Math.floor(remLakh / 1000);
  const hundreds = remLakh % 1000;

  if (crore > 0) words += convertTwoDigits(crore) + ' Crore ';
  if (lakh > 0) words += convertTwoDigits(lakh) + ' Lakh ';
  if (thousand > 0) words += convertTwoDigits(thousand) + ' Thousand ';
  if (hundreds > 0) words += convertThreeDigits(hundreds);

  return (words.trim() + ' Rupees Only');
}

/**
 * Generates the full HTML markup for the Temple Letterhead Receipt
 * @param {Object} donation
 * @param {'A5'|'A4'} paperSize
 */
export function generateReceiptLetterheadHtml(donation, paperSize = 'A5') {
  const normalizedSize = String(paperSize).toUpperCase() === 'A4' ? 'A4' : 'A5';
  const baseOrigin = typeof window !== 'undefined' && window.location && window.location.origin
    ? window.location.origin
    : '';

  const offerDateObj = donation.paymentDate
    ? new Date(donation.paymentDate)
    : (donation.date ? new Date(donation.date) : new Date());
  const validDateObj = Number.isNaN(offerDateObj.getTime()) ? new Date() : offerDateObj;

  const year = validDateObj.getFullYear();
  const fyStart = validDateObj.getMonth() >= 3 ? year : year - 1;
  const fyLabel = `${fyStart} – ${fyStart + 1}`;

  const receiptNo = escapeHtml(
    donation.receiptNumber || `KSM/SEVA/${year}/${String(donation.id || Date.now()).slice(-5)}`
  );
  const dateStr = escapeHtml(
    validDateObj.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })
  );
  const amountNum = parseFloat(donation.amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  const amountWords = escapeHtml(numberToIndianWords(donation.amount));

  const donorName = escapeHtml(donation.donorName || 'Devotee');
  const phone = escapeHtml(donation.phone || '—');
  const email = escapeHtml(donation.email || '—');
  const address = escapeHtml(donation.address || 'Kolar, Karnataka');
  const purpose = escapeHtml(donation.purpose || 'General Seva & Temple Fund');
  const paymentMethod = escapeHtml(donation.paymentMethod || 'UPI Payment');
  const referenceNo = escapeHtml(
    donation.cashReceiptNumber || donation.transactionId || donation.transactionRef || receiptNo
  );
  const receivedBy = donation.receivedBy ? escapeHtml(donation.receivedBy) : '';
  const statusStr = (donation.status || 'received').toLowerCase();
  const isConfirmed = statusStr === 'received' || statusStr === 'approved';
  const statusLabel = isConfirmed ? 'Confirmed & Approved' : 'Pending Verification';
  const statusColor = isConfirmed ? '#1E5B24' : '#8A5B00';

  const sealSrc = baseOrigin && TEMPLE_INFO.sealImage.startsWith('/')
    ? `${baseOrigin}${TEMPLE_INFO.sealImage}`
    : TEMPLE_INFO.sealImage;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  ${baseOrigin ? `<base href="${escapeHtml(baseOrigin)}/" />` : ''}
  <title>Official Seva Receipt - ${receiptNo}</title>
  <style id="page-size-style">
    @page {
      size: ${normalizedSize} portrait;
      margin: ${normalizedSize === 'A5' ? '6mm' : '10mm'};
    }
  </style>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Noto+Serif+Kannada:wght@500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      background: #EFE9DF;
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      color: #23140B;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 18px 12px;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    /* Screen Action Toolbar */
    .screen-controls {
      background: #23140B;
      color: #FAF3EB;
      width: 100%;
      max-width: ${normalizedSize === 'A5' ? '148mm' : '210mm'};
      padding: 10px 16px;
      border-radius: 8px;
      margin-bottom: 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.16);
      border: 1px solid rgba(197, 155, 39, 0.35);
    }

    .screen-controls .brand {
      font-family: 'Cinzel', serif;
      font-weight: 700;
      font-size: 0.85rem;
      letter-spacing: 0.4px;
      color: #F6E6B2;
    }

    .screen-controls .btn-group {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .size-toggle {
      display: inline-flex;
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(246, 230, 178, 0.3);
      border-radius: 6px;
      padding: 2px;
    }

    .size-btn {
      background: transparent;
      color: #FAF3EB;
      border: none;
      padding: 4px 10px;
      border-radius: 4px;
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
    }

    .size-btn.active {
      background: #C59B27;
      color: #23140B;
    }

    .screen-btn {
      background: #C59B27;
      color: #23140B;
      border: none;
      padding: 6px 14px;
      border-radius: 6px;
      font-weight: 700;
      font-size: 0.8rem;
      cursor: pointer;
    }

    .screen-btn:hover { background: #D8B03C; }

    .screen-btn.secondary {
      background: rgba(255, 255, 255, 0.12);
      color: #FFFFFF;
      border: 1px solid rgba(255, 255, 255, 0.25);
    }

    /* Main Receipt Sheet */
    .receipt-sheet {
      width: 100%;
      background: #FFFFFF;
      border: 1.5px solid #C59B27;
      outline: 3px solid #FFFDF9;
      box-shadow: 0 8px 28px rgba(35, 20, 11, 0.12);
      position: relative;
      overflow: hidden;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    /* A5 Compact Proportions (148mm x 210mm printable ~136mm x 198mm) */
    .receipt-sheet.size-a5 {
      max-width: 136mm;
      font-size: 9.2pt;
    }

    /* A4 Full Proportions (210mm x 297mm printable ~190mm x 277mm) */
    .receipt-sheet.size-a4 {
      max-width: 190mm;
      font-size: 10.5pt;
    }

    /* Top Gold Accent & Masthead */
    .peetham-header {
      padding: 12px 16px 10px;
      background: linear-gradient(180deg, #FFFDF9 0%, #FBF5EA 100%);
      border-top: 4px solid #721616;
      border-bottom: 1.5px solid #D9C396;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .size-a4 .peetham-header {
      padding: 18px 24px 14px;
      gap: 18px;
    }

    .peetham-seal {
      width: 54px;
      height: 54px;
      border-radius: 50%;
      border: 1.5px solid #C59B27;
      flex-shrink: 0;
      object-fit: cover;
      background: #FFFDF9;
    }

    .size-a4 .peetham-seal {
      width: 72px;
      height: 72px;
    }

    .peetham-titles {
      flex: 1;
      text-align: center;
    }

    .peetham-kannada {
      font-family: 'Noto Serif Kannada', serif;
      font-size: 0.92em;
      font-weight: 700;
      color: #721616;
      line-height: 1.3;
    }

    .peetham-lineage {
      font-family: 'Cinzel', serif;
      font-size: 0.68em;
      font-weight: 700;
      color: #8F6D10;
      letter-spacing: 0.9px;
      text-transform: uppercase;
      margin: 2px 0;
    }

    .peetham-name {
      font-family: 'Cinzel', serif;
      font-size: 1.15em;
      font-weight: 800;
      color: #23140B;
      letter-spacing: 0.5px;
      margin-bottom: 2px;
    }

    .peetham-contact {
      font-size: 0.74em;
      color: #543D2F;
      line-height: 1.35;
    }

    .peetham-shloka {
      font-family: 'Noto Serif Kannada', serif;
      font-size: 0.78em;
      font-weight: 700;
      color: #721616;
      margin-top: 2px;
    }

    /* Receipt Title Strip */
    .receipt-title-ribbon {
      background: linear-gradient(90deg, #561010 0%, #7A1A1A 50%, #561010 100%);
      color: #FFFFFF;
      padding: 6px 16px;
      border-top: 1px solid #C59B27;
      border-bottom: 1px solid #C59B27;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }

    .size-a4 .receipt-title-ribbon {
      padding: 9px 24px;
    }

    .ribbon-title {
      font-family: 'Cinzel', serif;
      font-size: 0.92em;
      font-weight: 800;
      letter-spacing: 1.1px;
      color: #F8E8B8;
    }

    .ribbon-kannada {
      font-family: 'Noto Serif Kannada', serif;
      font-size: 0.85em;
      font-weight: 700;
      color: #FFF6DD;
    }

    /* Compact Metadata Strip */
    .receipt-meta-bar {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      padding: 7px 16px;
      background: #FAF6EE;
      border-bottom: 1px solid #E6D7BA;
      gap: 8px;
    }

    .size-a4 .receipt-meta-bar {
      padding: 10px 24px;
    }

    .meta-item {
      display: flex;
      flex-direction: column;
    }

    .meta-label {
      color: #7F695B;
      font-size: 0.66em;
      text-transform: uppercase;
      font-weight: 700;
      letter-spacing: 0.5px;
    }

    .meta-val {
      font-weight: 700;
      font-size: 0.86em;
      color: #23140B;
    }

    /* Main Content Area */
    .receipt-body {
      padding: 12px 16px;
      position: relative;
    }

    .size-a4 .receipt-body {
      padding: 18px 24px;
    }

    /* Two-Column Unified Info Grid */
    .info-grid-2col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-bottom: 10px;
    }

    .size-a4 .info-grid-2col {
      gap: 16px;
      margin-bottom: 16px;
    }

    .info-box {
      border: 1px solid #EADCC4;
      border-radius: 4px;
      overflow: hidden;
      background: #FFFFFF;
    }

    .info-box-header {
      background: #FAF3E8;
      border-bottom: 1px solid #EADCC4;
      padding: 5px 10px;
      font-family: 'Cinzel', serif;
      font-size: 0.74em;
      font-weight: 700;
      color: #721616;
      letter-spacing: 0.6px;
      text-transform: uppercase;
    }

    .size-a4 .info-box-header {
      padding: 7px 12px;
    }

    .info-table {
      width: 100%;
      border-collapse: collapse;
    }

    .info-table td {
      padding: 4px 8px;
      font-size: 0.8em;
      border-bottom: 1px solid #F3EBDC;
      vertical-align: top;
      line-height: 1.35;
    }

    .size-a4 .info-table td {
      padding: 6px 12px;
      font-size: 0.86em;
    }

    .info-table tr:last-child td {
      border-bottom: none;
    }

    .info-table td.lbl {
      width: 38%;
      color: #6B5548;
      font-weight: 600;
    }

    .info-table td.val {
      color: #23140B;
      font-weight: 500;
      word-break: break-word;
    }

    /* Grand Amount Highlight Box */
    .amount-highlight-box {
      margin: 10px 0;
      padding: 10px 14px;
      background: linear-gradient(135deg, #FFFDF8 0%, #F9F0DC 100%);
      border: 1.5px solid #C59B27;
      border-radius: 5px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    }

    .size-a4 .amount-highlight-box {
      margin: 16px 0;
      padding: 14px 20px;
    }

    .amount-label {
      font-size: 0.7em;
      text-transform: uppercase;
      font-weight: 700;
      color: #721616;
      letter-spacing: 0.5px;
      margin-bottom: 2px;
    }

    .amount-words {
      font-size: 0.86em;
      font-weight: 700;
      color: #23140B;
      font-style: italic;
    }

    .amount-currency {
      font-family: 'Cinzel', serif;
      font-size: 1.45em;
      font-weight: 800;
      color: #721616;
      white-space: nowrap;
    }

    .size-a4 .amount-currency {
      font-size: 1.75em;
    }

    /* Compact Trust Bank Strip */
    .bank-strip {
      background: #FCF9F4;
      border: 1px solid #EADCC4;
      border-radius: 4px;
      padding: 6px 10px;
      font-size: 0.74em;
      color: #4A3525;
      line-height: 1.45;
      margin-bottom: 10px;
    }

    .size-a4 .bank-strip {
      padding: 9px 14px;
      font-size: 0.8em;
      margin-bottom: 14px;
    }

    .bank-strip strong {
      color: #721616;
    }

    /* Benediction & Signoff Side-by-Side */
    .bottom-section {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 14px;
      margin-top: 8px;
    }

    .size-a4 .bottom-section {
      margin-top: 16px;
      gap: 20px;
    }

    .benediction-box {
      flex: 1;
      padding: 8px 11px;
      background: #FAF6EE;
      border-left: 3px solid #C59B27;
      font-size: 0.74em;
      color: #4A3525;
      line-height: 1.45;
    }

    .size-a4 .benediction-box {
      padding: 11px 14px;
      font-size: 0.82em;
    }

    .benediction-box strong {
      color: #721616;
    }

    .signoff-right {
      text-align: center;
      min-width: 155px;
      flex-shrink: 0;
    }

    .size-a4 .signoff-right {
      min-width: 200px;
    }

    .signature-line {
      border-top: 1.2px solid #23140B;
      margin-top: 30px;
      padding-top: 4px;
    }

    .size-a4 .signature-line {
      margin-top: 44px;
      padding-top: 6px;
    }

    .signatory-title {
      font-family: 'Cinzel', serif;
      font-weight: 700;
      font-size: 0.76em;
      color: #23140B;
    }

    .signatory-sub {
      font-size: 0.68em;
      color: #6B5548;
    }

    .digital-note {
      margin-top: 8px;
      font-size: 0.68em;
      color: #7F695B;
      text-align: center;
    }

    /* Bottom Ribbon */
    .letterhead-bottom-ribbon {
      background: #1A100A;
      color: #E6D6BC;
      text-align: center;
      padding: 6px 12px;
      font-size: 0.7em;
      letter-spacing: 0.4px;
      border-top: 2px solid #C59B27;
    }

    .size-a4 .letterhead-bottom-ribbon {
      padding: 8px 16px;
      font-size: 0.76em;
    }

    @media (max-width: 520px) {
      .info-grid-2col {
        grid-template-columns: 1fr;
      }
      .bottom-section {
        flex-direction: column;
        align-items: stretch;
      }
      .signoff-right {
        align-self: flex-end;
      }
    }

    /* Print Rules */
    @media print {
      html, body {
        background: #FFFFFF;
        padding: 0;
        margin: 0;
      }
      .screen-controls {
        display: none !important;
      }
      .receipt-sheet {
        box-shadow: none;
        outline: none;
        max-width: 100% !important;
        width: 100% !important;
      }
      .info-grid-2col {
        grid-template-columns: 1fr 1fr !important;
      }
      .bottom-section {
        flex-direction: row !important;
        align-items: flex-end !important;
      }
    }
  </style>
</head>
<body>

  <div class="screen-controls" role="toolbar" aria-label="Receipt Actions">
    <div class="brand">Kolar Sringeri SriShankara Mutt &bull; Seva Receipt</div>
    <div class="btn-group">
      <div class="size-toggle" role="group" aria-label="Paper size">
        <button type="button" id="btn-size-a5" class="size-btn ${normalizedSize === 'A5' ? 'active' : ''}" onclick="setPaperSize('A5')">A5</button>
        <button type="button" id="btn-size-a4" class="size-btn ${normalizedSize === 'A4' ? 'active' : ''}" onclick="setPaperSize('A4')">A4</button>
      </div>
      <button type="button" class="screen-btn" onclick="window.print()">Print / Save PDF</button>
      <button type="button" class="screen-btn secondary" onclick="window.close()">Close</button>
    </div>
  </div>

  <div id="receipt-sheet" class="receipt-sheet size-${normalizedSize.toLowerCase()}">
    <div class="peetham-header">
      <img
        src="${escapeHtml(sealSrc)}"
        alt="Sringeri Peetham Sacred Emblem"
        class="peetham-seal"
        onerror="this.style.display='none'"
      />
      <div class="peetham-titles">
        <div class="peetham-kannada">${escapeHtml(TEMPLE_INFO.lineageKannada)}</div>
        <div class="peetham-lineage">${escapeHtml(TEMPLE_INFO.lineage)}</div>
        <h1 class="peetham-name">${escapeHtml(TEMPLE_INFO.name)}</h1>
        <div class="peetham-contact">
          ${escapeHtml(TEMPLE_INFO.addressFull)} &bull; Phone: ${escapeHtml(TEMPLE_INFO.phone)} &bull; ${escapeHtml(TEMPLE_INFO.email)}
        </div>
        <div class="peetham-shloka">${escapeHtml(TEMPLE_INFO.shloka || '॥ ಶ್ರೀ ಶಾರದಾಂಬಾ ಪ್ರಸನ್ನ ॥')}</div>
      </div>
      <img
        src="${escapeHtml(sealSrc)}"
        alt="Sringeri Peetham Sacred Emblem"
        class="peetham-seal"
        onerror="this.style.display='none'"
      />
    </div>

    <div class="receipt-title-ribbon">
      <div class="ribbon-kannada">ಕಾಣಿಕೆ / ಸೇವಾ ರಸೀದಿ</div>
      <div class="ribbon-title">OFFICIAL SEVA &amp; DONATION RECEIPT</div>
      <div class="ribbon-kannada">ಸೇವೆ</div>
    </div>

    <div class="receipt-meta-bar">
      <div class="meta-item">
        <span class="meta-label">Receipt No.</span>
        <span class="meta-val">${receiptNo}</span>
      </div>
      <div class="meta-item">
        <span class="meta-label">Offering Date</span>
        <span class="meta-val">${dateStr}</span>
      </div>
      <div class="meta-item">
        <span class="meta-label">Status</span>
        <span class="meta-val" style="color: ${statusColor};">${statusLabel}</span>
      </div>
    </div>

    <div class="receipt-body">
      <div class="info-grid-2col">
        <div class="info-box">
          <div class="info-box-header">Devotee Information / ಭಕ್ತರ ವಿವರ</div>
          <table class="info-table">
            <tbody>
              <tr>
                <td class="lbl">Devotee</td>
                <td class="val"><strong>Sri / Smt. ${donorName}</strong></td>
              </tr>
              <tr>
                <td class="lbl">Phone</td>
                <td class="val">${phone}</td>
              </tr>
              <tr>
                <td class="lbl">Email</td>
                <td class="val">${email}</td>
              </tr>
              <tr>
                <td class="lbl">Address</td>
                <td class="val">${address}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="info-box">
          <div class="info-box-header">Seva &amp; Payment / ಸೇವಾ ವಿವರ</div>
          <table class="info-table">
            <tbody>
              <tr>
                <td class="lbl">Seva / Purpose</td>
                <td class="val"><strong>${purpose}</strong></td>
              </tr>
              <tr>
                <td class="lbl">Payment Mode</td>
                <td class="val">${paymentMethod}</td>
              </tr>
              <tr>
                <td class="lbl">Ref / UTR</td>
                <td class="val">${referenceNo}</td>
              </tr>
              <tr>
                <td class="lbl">${receivedBy ? 'Received By' : 'Financial Year'}</td>
                <td class="val">${receivedBy || fyLabel}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="amount-highlight-box">
        <div>
          <div class="amount-label">Amount Received (In Words)</div>
          <div class="amount-words">${amountWords}</div>
        </div>
        <div class="amount-currency">&#8377; ${amountNum}</div>
      </div>

      <div class="bank-strip">
        <strong>Trust Bank Account:</strong> ${escapeHtml(BANK_DETAILS.accountName)} &bull;
        ${escapeHtml(BANK_DETAILS.bankName)} (${escapeHtml(BANK_DETAILS.branch)}) &bull;
        A/C: <strong>${escapeHtml(BANK_DETAILS.accountNumber)}</strong> &bull;
        IFSC: <strong>${escapeHtml(BANK_DETAILS.ifsc)}</strong>
      </div>

      <div class="bottom-section">
        <div class="benediction-box">
          <strong>॥ ಆಶೀರ್ವಚನ &bull; Sacred Peetham Benediction ॥</strong><br />
          May the divine grace of Jagadguru Sri Adi Shankaracharya and Goddess Sri Sharadamba bestow health, peace, and spiritual prosperity upon you and your family.
        </div>

        <div class="signoff-right">
          <div class="signature-line">
            <div class="signatory-title">Authorized Signatory</div>
            <div class="signatory-sub">Dharmadhikari / Office &bull; Kolar Srimath</div>
          </div>
        </div>
      </div>

      <div class="digital-note">
        System-authenticated digital receipt issued by ${escapeHtml(TEMPLE_INFO.name)}. Contributions support daily poojas, Annadanam, and Vedic learning.
      </div>
    </div>

    <div class="letterhead-bottom-ribbon">
      ॥ ಶ್ರೀ ಶಾರದಾಂಬಾ ಸನ್ನಿಧಿ &bull; ${escapeHtml(TEMPLE_INFO.name)} &bull; ${escapeHtml(TEMPLE_INFO.website)} ॥
    </div>
  </div>

  <script>
    function setPaperSize(size) {
      var normalized = size === 'A4' ? 'A4' : 'A5';
      var sheet = document.getElementById('receipt-sheet');
      var btnA5 = document.getElementById('btn-size-a5');
      var btnA4 = document.getElementById('btn-size-a4');
      var pageStyle = document.getElementById('page-size-style');
      var controls = document.querySelector('.screen-controls');

      if (sheet) {
        sheet.classList.remove('size-a5', 'size-a4');
        sheet.classList.add('size-' + normalized.toLowerCase());
      }
      if (btnA5) btnA5.classList.toggle('active', normalized === 'A5');
      if (btnA4) btnA4.classList.toggle('active', normalized === 'A4');
      if (controls) {
        controls.style.maxWidth = normalized === 'A5' ? '148mm' : '210mm';
      }
      if (pageStyle) {
        pageStyle.textContent = '@page { size: ' + normalized + ' portrait; margin: ' + (normalized === 'A5' ? '6mm' : '10mm') + '; }';
      }
    }
  </script>
</body>
</html>`;
}

/**
 * Opens a print-ready window with the Letterhead Receipt
 */
export function openReceiptLetterhead(donation, paperSize = 'A5') {
  const html = generateReceiptLetterheadHtml(donation, paperSize);
  const printWindow = window.open('', '_blank', 'width=880,height=920,menubar=no,toolbar=no,location=no');
  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
  } else {
    downloadReceiptLetterheadFile(donation, paperSize);
  }
}

/**
 * Downloads the Letterhead Receipt as an HTML file
 */
export function downloadReceiptLetterheadFile(donation, paperSize = 'A5') {
  const html = generateReceiptLetterheadHtml(donation, paperSize);
  const receiptNo = donation.receiptNumber || `KSM-SEVA-${donation.id || Date.now()}`;
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Receipt-${receiptNo.replace(/[^a-zA-Z0-9_-]/g, '_')}-${paperSize}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}
