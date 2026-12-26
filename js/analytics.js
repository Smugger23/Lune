// Cycle math, recurring due-date detection, and spending analytics.

import {
  addDays,
  diffDaysInclusive,
  formatShortDate,
  getMonthName,
  getMonthShort,
  pad2,
  parseLocalDate,
  toLocalDateStr
} from './format.js';

export function clampCycleStartDay(day) {
  const n = Math.round(Number(day) || 1);
  return Math.max(1, Math.min(28, n));
}

export function getCycleForDate(dateStr, cycleStartDay = 1) {
  const startDay = clampCycleStartDay(cycleStartDay);
  const [year, month, day] = String(dateStr).split('-').map(Number);
  if (startDay === 1 || day >= startDay) {
    return `${year}-${pad2(month)}`;
  }
  const prev = new Date(year, month - 2, 1, 12, 0, 0);
  return `${prev.getFullYear()}-${pad2(prev.getMonth() + 1)}`;
}

export function shiftCycleKey(cycleKey, deltaMonths) {
  const [y, m] = String(cycleKey).split('-').map(Number);
  const d = new Date(y, (m || 1) - 1 + deltaMonths, 1, 12, 0, 0);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
}

export function getCycleBounds(cycleKey, cycleStartDay = 1) {
  const startDay = clampCycleStartDay(cycleStartDay);
  const [y, m] = String(cycleKey).split('-').map(Number);
  if (startDay === 1) {
    const startDate = new Date(y, m - 1, 1, 12, 0, 0);
    const endDate = new Date(y, m, 0, 12, 0, 0);
    const startStr = toLocalDateStr(startDate);
    const endStr = toLocalDateStr(endDate);
    return {
      cycleKey,
      startStr,
      endStr,
      totalDays: endDate.getDate()
    };
  }
  const startDate = new Date(y, m - 1, startDay, 12, 0, 0);
  const nextStart = new Date(y, m, startDay, 12, 0, 0);
  const endDate = new Date(nextStart.getTime());
  endDate.setDate(endDate.getDate() - 1);
  const startStr = toLocalDateStr(startDate);
  const endStr = toLocalDateStr(endDate);
  return {
    cycleKey,
    startStr,
    endStr,
    totalDays: diffDaysInclusive(startStr, endStr)
  };
}

export function formatCycleLabel(cycleKey, cycleStartDay = 1) {
  const startDay = clampCycleStartDay(cycleStartDay);
  const [y, m] = String(cycleKey).split('-').map(Number);
  if (startDay === 1) {
    return `${getMonthName((m || 1) - 1)} ${y}`;
  }
  const { startStr, endStr } = getCycleBounds(cycleKey, startDay);
  return `${formatShortDate(startStr)} – ${formatShortDate(endStr)}`;
}

export function formatCycleShortLabel(cycleKey, cycleStartDay = 1) {
  const [y, m] = String(cycleKey).split('-').map(Number);
  const short = getMonthShort((m || 1) - 1);
  return startDayIsCustom(cycleStartDay) ? `${short}` : short;
}

function startDayIsCustom(cycleStartDay) {
  return clampCycleStartDay(cycleStartDay) > 1;
}

export function getCycleYearSuffix(cycleKey) {
  return String(cycleKey).slice(0, 4);
}

export function getDueDateInCycle(cycleKey, cycleStartDay = 1, dueDay = 1) {
  const startDay = clampCycleStartDay(cycleStartDay);
  const safeDue = clampCycleStartDay(dueDay);
  const [y, m] = String(cycleKey).split('-').map(Number);
  if (startDay === 1 || safeDue >= startDay) {
    return `${y}-${pad2(m)}-${pad2(safeDue)}`;
  }
  const next = new Date(y, m, safeDue, 12, 0, 0);
  return toLocalDateStr(next);
}

export function getExpensesInCycle(expenses, cycleKey, cycleStartDay = 1) {
  return expenses.filter((e) => getCycleForDate(e.date, cycleStartDay) === cycleKey);
}

export function getDueRecurringBills(recurring, recurringActions, cycleKey, cycleStartDay = 1, todayStr = toLocalDateStr()) {
  const actionMap = new Map(recurringActions.map((a) => [a.id, a]));
  const dueList = [];

  for (const bill of recurring) {
    if (!bill.active) continue;
    const dueDate = getDueDateInCycle(cycleKey, cycleStartDay, bill.dueDay);
    if (dueDate > todayStr) continue;
    const actionKey = `${bill.id}__${cycleKey}`;
    if (actionMap.has(actionKey)) continue;
    dueList.push({ bill, dueDate, actionKey });
  }

  dueList.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  return dueList;
}

export function getRecurringStatusForCycle(bill, recurringActions, cycleKey, cycleStartDay = 1, todayStr = toLocalDateStr()) {
  const actionKey = `${bill.id}__${cycleKey}`;
  const action = recurringActions.find((a) => a.id === actionKey);
  const dueDate = getDueDateInCycle(cycleKey, cycleStartDay, bill.dueDay);
  if (action) {
    return { status: action.status, action, dueDate };
  }
  if (!bill.active) {
    return { status: 'paused', action: null, dueDate };
  }
  if (dueDate <= todayStr) {
    return { status: 'due', action: null, dueDate };
  }
  return { status: 'upcoming', action: null, dueDate };
}

export function computeCycleStats(expenses, cycleKey, cycleStartDay = 1, monthlyBudget = 0, todayStr = toLocalDateStr()) {
  const bounds = getCycleBounds(cycleKey, cycleStartDay);
  const currentCycleKey = getCycleForDate(todayStr, cycleStartDay);
  const isCurrent = cycleKey === currentCycleKey;
  const isFuture = cycleKey > currentCycleKey;

  const items = getExpensesInCycle(expenses, cycleKey, cycleStartDay);
  let total = 0;
  let fixedTotal = 0;
  let variableTotal = 0;
  let todayTotal = 0;
  const byDay = new Map();

  for (const e of items) {
    const amt = Math.round(Number(e.amount) || 0);
    total += amt;
    if (e.type === 'fixed') {
      fixedTotal += amt;
    } else {
      variableTotal += amt;
    }
    if (e.date === todayStr) {
      todayTotal += amt;
    }
    byDay.set(e.date, (byDay.get(e.date) || 0) + amt);
  }

  let elapsedDays = bounds.totalDays;
  let remainingDaysInclusive = 0;
  if (isCurrent) {
    elapsedDays = Math.max(1, Math.min(bounds.totalDays, diffDaysInclusive(bounds.startStr, todayStr)));
    remainingDaysInclusive = Math.max(1, bounds.totalDays - elapsedDays + 1);
  } else if (isFuture) {
    elapsedDays = 0;
    remainingDaysInclusive = bounds.totalDays;
  }

  const dailyAvg = elapsedDays > 0 ? Math.round(total / elapsedDays) : 0;
  const variableDailyAvg = elapsedDays > 0 ? variableTotal / elapsedDays : 0;
  const projectedEnd = isCurrent
    ? Math.round(variableDailyAvg * bounds.totalDays + fixedTotal)
    : total;

  let highestDay = null;
  for (const [dateStr, amount] of byDay.entries()) {
    if (!highestDay || amount > highestDay.amount) {
      highestDay = { dateStr, amount };
    }
  }

  const budget = Math.max(0, Math.round(Number(monthlyBudget) || 0));
  const hasBudget = budget > 0;
  const budgetLeft = hasBudget ? budget - total : null;
  const budgetPct = hasBudget ? Math.round((total / budget) * 100) : 0;
  const safePerDay = hasBudget && isCurrent
    ? Math.max(0, Math.floor((budget - total) / remainingDaysInclusive))
    : null;

  return {
    cycleKey,
    bounds,
    isCurrent,
    isFuture,
    count: items.length,
    total,
    fixedTotal,
    variableTotal,
    todayTotal,
    elapsedDays,
    remainingDaysInclusive,
    dailyAvg,
    projectedEnd,
    highestDay,
    hasBudget,
    budget,
    budgetLeft,
    budgetPct,
    safePerDay,
    items
  };
}

export function computeAvgMonthlySpend(expenses, cycleStartDay = 1) {
  const totalsByCycle = new Map();
  for (const e of expenses) {
    const ck = getCycleForDate(e.date, cycleStartDay);
    totalsByCycle.set(ck, (totalsByCycle.get(ck) || 0) + (Math.round(Number(e.amount) || 0)));
  }
  let sum = 0;
  let count = 0;
  for (const val of totalsByCycle.values()) {
    if (val > 0) {
      sum += val;
      count += 1;
    }
  }
  return {
    average: count > 0 ? Math.round(sum / count) : 0,
    cycleCount: count
  };
}

export function computeMonthlyTrend(expenses, endCycleKey, count = 6, cycleStartDay = 1) {
  const totalsByCycle = new Map();
  for (const e of expenses) {
    const ck = getCycleForDate(e.date, cycleStartDay);
    totalsByCycle.set(ck, (totalsByCycle.get(ck) || 0) + (Math.round(Number(e.amount) || 0)));
  }

  const bars = [];
  for (let i = count - 1; i >= 0; i--) {
    const ck = shiftCycleKey(endCycleKey, -i);
    bars.push({
      cycleKey: ck,
      label: formatCycleShortLabel(ck, cycleStartDay),
      fullLabel: formatCycleLabel(ck, cycleStartDay),
      total: totalsByCycle.get(ck) || 0
    });
  }

  const maxTotal = bars.reduce((m, b) => Math.max(m, b.total), 0);
  const { average: avgMonthly, cycleCount } = computeAvgMonthlySpend(expenses, cycleStartDay);
  const scaleMax = Math.max(maxTotal, avgMonthly, 1);

  return { bars, maxTotal, avgMonthly, cycleCount, scaleMax };
}

export function computeCategoryBreakdownWithMoM(expenses, categories, cycleKey, cycleStartDay = 1) {
  const prevCycleKey = shiftCycleKey(cycleKey, -1);
  const currentItems = getExpensesInCycle(expenses, cycleKey, cycleStartDay);
  const prevItems = getExpensesInCycle(expenses, prevCycleKey, cycleStartDay);

  const catMap = new Map(categories.map((c) => [c.id, c]));
  const currentTotals = new Map();
  const currentCounts = new Map();
  const prevTotals = new Map();

  let cycleTotal = 0;
  for (const e of currentItems) {
    const amt = Math.round(Number(e.amount) || 0);
    const id = catMap.has(e.categoryId) ? e.categoryId : 'other';
    currentTotals.set(id, (currentTotals.get(id) || 0) + amt);
    currentCounts.set(id, (currentCounts.get(id) || 0) + 1);
    cycleTotal += amt;
  }

  for (const e of prevItems) {
    const amt = Math.round(Number(e.amount) || 0);
    const id = catMap.has(e.categoryId) ? e.categoryId : 'other';
    prevTotals.set(id, (prevTotals.get(id) || 0) + amt);
  }

  const rows = [];
  for (const [id, total] of currentTotals.entries()) {
    const cat = catMap.get(id) || { id: 'other', name: 'Other', icon: 'moon', color: '#9CA6C9' };
    const prevTotal = prevTotals.get(id) || 0;
    const share = cycleTotal > 0 ? Math.round((total / cycleTotal) * 100) : 0;
    let deltaPct = null;
    let deltaLabel = '';
    if (prevTotal === 0) {
      deltaLabel = 'New';
    } else {
      deltaPct = Math.round(((total - prevTotal) / prevTotal) * 100);
      if (deltaPct > 0) deltaLabel = `+${deltaPct}%`;
      else if (deltaPct < 0) deltaLabel = `${deltaPct}%`;
      else deltaLabel = '0%';
    }
    rows.push({
      category: cat,
      total,
      count: currentCounts.get(id) || 0,
      prevTotal,
      share,
      deltaPct,
      deltaLabel
    });
  }

  rows.sort((a, b) => b.total - a.total);
  return { rows, cycleTotal };
}

export function computeMoMTotalDelta(expenses, cycleKey, cycleStartDay = 1) {
  const prevCycleKey = shiftCycleKey(cycleKey, -1);
  const currentTotal = getExpensesInCycle(expenses, cycleKey, cycleStartDay)
    .reduce((s, e) => s + (Math.round(Number(e.amount) || 0)), 0);
  const prevTotal = getExpensesInCycle(expenses, prevCycleKey, cycleStartDay)
    .reduce((s, e) => s + (Math.round(Number(e.amount) || 0)), 0);

  if (prevTotal === 0) {
    return { prevTotal: 0, deltaPct: null, label: currentTotal > 0 ? 'First mo' : '—' };
  }
  const deltaPct = Math.round(((currentTotal - prevTotal) / prevTotal) * 100);
  const label = deltaPct > 0 ? `+${deltaPct}%` : `${deltaPct}%`;
  return { prevTotal, deltaPct, label };
}

export function getScheduledMonthlyFixedTotal(recurring) {
  return recurring
    .filter((r) => r.active)
    .reduce((sum, r) => sum + (Math.round(Number(r.amount) || 0)), 0);
}

export function getTopExpenses(items, limit = 3) {
  return [...items]
    .sort((a, b) => (b.amount - a.amount) || (b.createdAt - a.createdAt))
    .slice(0, limit);
}

export function getRecentExpenses(expenses, limit = 8) {
  return [...expenses]
    .sort((a, b) => b.date.localeCompare(a.date) || ((b.createdAt || 0) - (a.createdAt || 0)))
    .slice(0, limit);
}

export function groupExpensesByDate(expenses) {
  const sorted = [...expenses].sort(
    (a, b) => b.date.localeCompare(a.date) || ((b.createdAt || 0) - (a.createdAt || 0))
  );
  const groups = [];
  let current = null;
  for (const e of sorted) {
    if (!current || current.date !== e.date) {
      current = { date: e.date, total: 0, items: [] };
      groups.push(current);
    }
    current.items.push(e);
    current.total += Math.round(Number(e.amount) || 0);
  }
  return groups;
}

export function getYesterdayStr(todayStr = toLocalDateStr()) {
  return addDays(todayStr, -1);
}

export function getNextDueDatePreview(dueDay, cycleStartDay = 1, todayStr = toLocalDateStr()) {
  const cycleKey = getCycleForDate(todayStr, cycleStartDay);
  const due = getDueDateInCycle(cycleKey, cycleStartDay, dueDay);
  if (due >= todayStr) return due;
  return getDueDateInCycle(shiftCycleKey(cycleKey, 1), cycleStartDay, dueDay);
}

export function getDateInputDayLabel(dateStr) {
  return parseLocalDate(dateStr).getDate();
}
