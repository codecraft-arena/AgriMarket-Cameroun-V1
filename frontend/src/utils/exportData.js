import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { saveAs } from 'file-saver';

/**
 * Filter data by period (monthly, quarterly, semi-annual, annual).
 * @param {Array} data - Array of objects with `created_at` or `date` field.
 * @param {'monthly'|'quarterly'|'semi-annual'|'annual'} period
 * @param {string} dateField - The date field name (default: 'created_at')
 * @returns {Array} Filtered data
 */
export function filterByPeriod(data, period, dateField = 'created_at') {
  if (!period || period === 'all') return data;

  const now = new Date();
  let startDate;

  switch (period) {
    case 'monthly':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case 'quarterly':
      startDate = new Date(now.getFullYear(), now.getMonth() - 3, 1);
      break;
    case 'semi-annual':
      startDate = new Date(now.getFullYear(), now.getMonth() - 6, 1);
      break;
    case 'annual':
      startDate = new Date(now.getFullYear(), 0, 1);
      break;
    default:
      return data;
  }

  return data.filter(item => {
    const d = new Date(item[dateField]);
    return d >= startDate;
  });
}

/**
 * Get period label in French.
 */
export function getPeriodLabel(period) {
  const labels = {
    all: 'Toutes les données',
    monthly: 'Ce mois',
    quarterly: 'Ce trimestre',
    'semi-annual': 'Ce semestre',
    annual: 'Cette année',
  };
  return labels[period] || period;
}

/**
 * Export data to JSON file.
 */
export function exportToJSON(data, filename = 'export') {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  saveAs(blob, `${filename}.json`);
}

/**
 * Export data to PDF using jsPDF + autoTable.
 * @param {Object} options
 * @param {string} options.title - Document title
 * @param {string[]} options.columns - Column headers
 * @param {string[]} options.keys - Object keys for each column
 * @param {Array} options.data - Array of objects
 * @param {string} options.filename - File name
 * @param {string} [options.period] - Period label to show in header
 * @param {Object[]} [options.stats] - Extra stats to show [{label, value}]
 */
export function exportToPDF({ title, columns, keys, data, filename = 'export', period, stats }) {
  const doc = new jsPDF();

  // Title
  doc.setFontSize(18);
  doc.setTextColor(34, 112, 67); // green
  doc.text(title, 14, 20);

  // Sub info
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Exporté le ${new Date().toLocaleDateString('fr-CM')}`, 14, 28);
  if (period) {
    doc.text(`Période : ${getPeriodLabel(period)}`, 14, 34);
  }

  let startY = period ? 42 : 36;

  // Stats block
  if (stats && stats.length > 0) {
    doc.setFontSize(11);
    doc.setTextColor(50);
    stats.forEach((s, i) => {
      doc.text(`${s.label} : ${s.value}`, 14, startY + i * 7);
    });
    startY += stats.length * 7 + 6;
  }

  // Table
  const tableData = data.map(row => keys.map(k => {
    const val = k.includes('.') ? k.split('.').reduce((o, p) => o?.[p], row) : row[k];
    return val ?? '—';
  }));

  autoTable(doc, {
    head: [columns],
    body: tableData,
    startY,
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [34, 112, 67], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [245, 250, 245] },
    margin: { left: 14, right: 14 },
  });

  doc.save(`${filename}.pdf`);
}

/**
 * Export data to a Word-like .doc file using HTML table in Blob.
 * @param {Object} options - Same as exportToPDF
 */
export function exportToWord({ title, columns, keys, data, filename = 'export', period, stats }) {
  let html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head><meta charset="utf-8">
    <style>
      body { font-family: Calibri, Arial, sans-serif; padding: 20px; }
      h1 { color: #227043; margin-bottom: 4px; }
      .meta { color: #666; font-size: 12px; margin-bottom: 16px; }
      .stats { margin-bottom: 16px; }
      .stats span { display: block; font-size: 13px; color: #333; margin: 2px 0; }
      table { border-collapse: collapse; width: 100%; margin-top: 12px; }
      th { background: #227043; color: white; padding: 8px 10px; text-align: left; font-size: 12px; }
      td { border: 1px solid #ddd; padding: 6px 10px; font-size: 12px; }
      tr:nth-child(even) { background: #f5faf5; }
    </style></head><body>
    <h1>${title}</h1>
    <div class="meta">Exporté le ${new Date().toLocaleDateString('fr-CM')}${period ? ` — Période : ${getPeriodLabel(period)}` : ''}</div>`;

  if (stats && stats.length > 0) {
    html += '<div class="stats">';
    stats.forEach(s => { html += `<span><strong>${s.label} :</strong> ${s.value}</span>`; });
    html += '</div>';
  }

  html += '<table><thead><tr>';
  columns.forEach(col => { html += `<th>${col}</th>`; });
  html += '</tr></thead><tbody>';

  data.forEach(row => {
    html += '<tr>';
    keys.forEach(k => {
      const val = k.includes('.') ? k.split('.').reduce((o, p) => o?.[p], row) : row[k];
      html += `<td>${val ?? '—'}</td>`;
    });
    html += '</tr>';
  });

  html += '</tbody></table></body></html>';

  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  saveAs(blob, `${filename}.doc`);
}

/**
 * Unified export function.
 * @param {'pdf'|'word'|'json'} format
 * @param {Object} options - Export options (title, columns, keys, data, filename, period, stats)
 */
export function exportData(format, options) {
  switch (format) {
    case 'pdf':
      exportToPDF(options);
      break;
    case 'word':
      exportToWord(options);
      break;
    case 'json':
      exportToJSON(options.data, options.filename);
      break;
    default:
      console.warn('Format non supporté:', format);
  }
}
