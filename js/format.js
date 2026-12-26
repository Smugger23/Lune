// Formatting & local-date helpers (avoids UTC shift bugs in UTC+7).

const idrFormatter = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 0
});

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function formatIDR(amount) {
  const num = Math.round(Number(amount) || 0);
  if (num < 0) {
    return `-Rp ${idrFormatter.format(Math.abs(num))}`;
  }
  return `Rp ${idrFormatter.format(num)}`;
}

export function formatRawDigits(digits) {
  const cleaned = String(digits || '').replace(/\D/g, '');
  if (!cleaned) return '0';
  return idrFormatter.format(Number(cleaned));
}

export function formatCompactIDR(amount) {
  const num = Math.round(Math.abs(Number(amount) || 0));
  const sign = (Number(amount) || 0) < 0 ? '-' : '';
  if (num === 0) return 'Rp 0';
  if (num >= 1_000_000_000) {
    const val = (num / 1_000_000_000).toFixed(1).replace('.', ',').replace(/,0$/, '');
    return `${sign}${val}M`;
  }
  if (num >= 1_000_000) {
    const val = (num / 1_000_000).toFixed(1).replace('.', ',').replace(/,0$/, '');
    return `${sign}${val}jt`;
  }
  if (num >= 1000) {
    const val = (num / 1000).toFixed(num < 10_000 && num % 1000 !== 0 ? 1 : 0).replace('.', ',').replace(/,0$/, '');
    return `${sign}${val}rb`;
  }
  return `${sign}Rp ${num}`;
}

export function pad2(n) {
  return String(n).padStart(2, '0');
}

export function toLocalDateStr(date = new Date()) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseLocalDate(dateStr) {
  const [y, m, d] = String(dateStr).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function addDays(dateStr, delta) {
  const d = parseLocalDate(dateStr);
  d.setDate(d.getDate() + delta);
  return toLocalDateStr(d);
}

export function diffDaysInclusive(startStr, endStr) {
  const s = parseLocalDate(startStr);
  const e = parseLocalDate(endStr);
  const ms = e.getTime() - s.getTime();
  return Math.round(ms / 86400000) + 1;
}

export function formatDateHeader(dateStr) {
  const today = toLocalDateStr();
  const yesterday = addDays(today, -1);
  if (dateStr === today) return 'Today';
  if (dateStr === yesterday) return 'Yesterday';
  const d = parseLocalDate(dateStr);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  const base = `${DAY_NAMES[d.getDay()]}, ${d.getDate()} ${MONTH_SHORT[d.getMonth()]}`;
  return sameYear ? base : `${base} ${d.getFullYear()}`;
}

export function formatShortDate(dateStr) {
  const d = parseLocalDate(dateStr);
  return `${d.getDate()} ${MONTH_SHORT[d.getMonth()]}`;
}

export function formatTime(timestamp) {
  const d = new Date(timestamp);
  if (Number.isNaN(d.getTime())) return '';
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

export function getMonthName(monthIndex0) {
  return MONTH_NAMES[monthIndex0] || '';
}

export function getMonthShort(monthIndex0) {
  return MONTH_SHORT[monthIndex0] || '';
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function hexToRgba(hex, alpha = 1) {
  const clean = String(hex || '#9B8CFF').replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
