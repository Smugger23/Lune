// CSV export (UTF-8 BOM, RFC 4180 + formula-injection safe) & JSON backup/restore.

import { formatTime, toLocalDateStr } from './format.js';
import { getCycleForDate } from './analytics.js';

function sanitizeCsvText(val) {
  const s = String(val ?? '');
  if (/^[=+\-@\t\r]/.test(s)) {
    return `'${s}`;
  }
  return s;
}

function quoteCsvCell(val) {
  const s = String(val ?? '');
  if (/[",\n\r]/.test(s)) {
    return `"${s.replaceAll('"', '""')}"`;
  }
  return s;
}

export function buildExpensesCSV(expenses, categories, cycleStartDay = 1) {
  const catMap = new Map(categories.map((c) => [c.id, c.name]));
  const header = ['Date', 'Time', 'Category', 'Note', 'Amount_IDR', 'Type', 'Cycle'];
  const sorted = [...expenses].sort(
    (a, b) => a.date.localeCompare(b.date) || ((a.createdAt || 0) - (b.createdAt || 0))
  );

  const lines = [header.join(',')];
  for (const e of sorted) {
    const categoryName = catMap.get(e.categoryId) || 'Other';
    const row = [
      quoteCsvCell(e.date),
      quoteCsvCell(formatTime(e.createdAt)),
      quoteCsvCell(sanitizeCsvText(categoryName)),
      quoteCsvCell(sanitizeCsvText(e.note || '')),
      String(Math.round(Number(e.amount) || 0)),
      e.type === 'fixed' ? 'Fixed' : 'Variable',
      quoteCsvCell(getCycleForDate(e.date, cycleStartDay))
    ];
    lines.push(row.join(','));
  }

  // UTF-8 BOM makes Excel open Indonesian notes cleanly
  return `\uFEFF${lines.join('\r\n')}\r\n`;
}

export function triggerFileDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 500);
}

export function downloadCSV(expenses, categories, cycleStartDay = 1, label = 'all') {
  const csv = buildExpensesCSV(expenses, categories, cycleStartDay);
  const safeLabel = String(label).replace(/[^a-zA-Z0-9_-]/g, '-');
  const filename = `lune-expenses-${safeLabel}-${toLocalDateStr()}.csv`;
  triggerFileDownload(csv, filename, 'text/csv;charset=utf-8');
  return { filename, count: expenses.length };
}

export function downloadBackupJSON(snapshot) {
  const json = JSON.stringify(snapshot, null, 2);
  const filename = `lune-backup-${toLocalDateStr()}.json`;
  triggerFileDownload(json, filename, 'application/json;charset=utf-8');
  return filename;
}

export function validateBackupJSON(rawText) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('This file is not valid JSON.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Backup file format is invalid.');
  }

  const data = parsed.app === 'lune' && parsed.data && typeof parsed.data === 'object'
    ? parsed.data
    : parsed;

  if (!Array.isArray(data.expenses) || !Array.isArray(data.categories)) {
    throw new Error('Backup file is missing expenses or categories data.');
  }

  const validExpenses = data.expenses.filter(
    (e) => e && typeof e.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(e.date) && Number.isFinite(Number(e.amount))
  );

  return {
    exportedAt: parsed.exportedAt || null,
    data: {
      expenses: validExpenses,
      categories: data.categories,
      presets: Array.isArray(data.presets) ? data.presets : [],
      recurring: Array.isArray(data.recurring) ? data.recurring : [],
      recurringActions: Array.isArray(data.recurringActions) ? data.recurringActions : [],
      settings: data.settings && typeof data.settings === 'object' ? data.settings : {}
    },
    summary: {
      expenses: validExpenses.length,
      categories: data.categories.length,
      presets: Array.isArray(data.presets) ? data.presets.length : 0,
      recurring: Array.isArray(data.recurring) ? data.recurring.length : 0
    }
  };
}
