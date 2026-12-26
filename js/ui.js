// Pure, XSS-safe HTML template renderers for Lune.

import {
  CATEGORY_ICONS,
  DREAMY_COLORS,
  UI_ICONS,
  getCategoryIcon
} from './icons.js';
import {
  escapeHtml,
  formatCompactIDR,
  formatDateHeader,
  formatIDR,
  formatRawDigits,
  formatShortDate,
  formatTime,
  hexToRgba,
  toLocalDateStr
} from './format.js';
import {
  computeAvgMonthlySpend,
  computeCategoryBreakdownWithMoM,
  computeCycleStats,
  computeMoMTotalDelta,
  computeMonthlyTrend,
  formatCycleLabel,
  getCycleBounds,
  getCycleForDate,
  getDueRecurringBills,
  getExpensesInCycle,
  getRecentExpenses,
  getRecurringStatusForCycle,
  getScheduledMonthlyFixedTotal,
  getTopExpenses,
  getYesterdayStr,
  groupExpensesByDate
} from './analytics.js';

function getCatMap(categories) {
  return new Map(categories.map((c) => [c.id, c]));
}

const CHEVRON_DOWN_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`;

function renderSelectShell(id, optionsHtml, selectedLabel) {
  return `
    <div class="select-shell">
      <span class="select-shell-label">${escapeHtml(selectedLabel)}</span>
      <span class="select-shell-chevron" aria-hidden="true">${CHEVRON_DOWN_SVG}</span>
      <select id="${escapeHtml(id)}" class="select-native">${optionsHtml}</select>
    </div>
  `;
}

function getCat(catMap, id) {
  return catMap.get(id) || { id: 'other', name: 'Other', icon: 'moon', color: '#9CA6C9' };
}

function budgetTone(stats) {
  if (!stats.hasBudget) return 'is-calm';
  if (stats.budgetPct >= 100) return 'is-danger';
  if (stats.budgetPct >= 80) return 'is-warn';
  return 'is-calm';
}

function renderExpenseRow(expense, catMap, showDate = false) {
  const cat = getCat(catMap, expense.categoryId);
  const title = expense.note ? expense.note : cat.name;
  const timeStr = formatTime(expense.createdAt);
  const subParts = [];
  if (expense.note) subParts.push(cat.name);
  if (showDate) subParts.push(formatShortDate(expense.date));
  else if (timeStr) subParts.push(timeStr);
  if (!expense.note && !showDate && !timeStr) subParts.push('Logged');

  return `
    <button type="button" class="expense-row" data-action="edit-expense" data-id="${escapeHtml(expense.id)}">
      <div class="cat-avatar">
        ${getCategoryIcon(cat.icon)}
      </div>
      <div class="expense-body">
        <div class="expense-title-line">
          <span class="expense-title">${escapeHtml(title)}</span>
          ${expense.type === 'fixed' ? '<span class="fixed-tag">Fixed</span>' : ''}
        </div>
        <div class="expense-sub">${escapeHtml(subParts.join(' · '))}</div>
      </div>
      <div class="expense-amount tabular">-${escapeHtml(formatIDR(expense.amount))}</div>
    </button>
  `;
}

export function renderTodayView(state) {
  const todayStr = toLocalDateStr();
  const cycleStartDay = state.settings.cycleStartDay;
  const currentCycleKey = getCycleForDate(todayStr, cycleStartDay);
  const stats = computeCycleStats(
    state.expenses,
    currentCycleKey,
    cycleStartDay,
    state.settings.monthlyBudget,
    todayStr
  );
  const dueBills = getDueRecurringBills(
    state.recurring,
    state.recurringActions,
    currentCycleKey,
    cycleStartDay,
    todayStr
  );
  const catMap = getCatMap(state.categories);
  const recent = getRecentExpenses(stats.items, 8);
  const tone = budgetTone(stats);
  const totalFormatted = formatIDR(stats.total).replace(/^Rp\s*/, '');

  const cycleLabel = formatCycleLabel(currentCycleKey, cycleStartDay);
  const avgMonthly = computeAvgMonthlySpend(state.expenses, cycleStartDay);

  const budgetHtml = stats.hasBudget
    ? `
      <div class="budget-block">
        <div class="budget-label-row">
          <span class="muted-note">
            ${stats.budgetPct}% of ${escapeHtml(formatIDR(stats.budget))}
          </span>
          <span class="tabular ${tone === 'is-danger' ? 'hero-meta-value is-danger' : tone === 'is-warn' ? 'hero-meta-value is-warn' : 'hero-meta-value is-calm'}" style="font-size:12.5px">
            ${stats.budgetLeft >= 0
              ? `${escapeHtml(formatIDR(stats.budgetLeft))} left`
              : `${escapeHtml(formatIDR(Math.abs(stats.budgetLeft)))} over`}
          </span>
        </div>
        <div class="budget-track" role="progressbar" aria-valuenow="${Math.min(100, stats.budgetPct)}" aria-valuemin="0" aria-valuemax="100">
          <div class="budget-fill ${tone}" style="width:${Math.min(100, Math.max(stats.total > 0 ? 3 : 0, stats.budgetPct))}%"></div>
        </div>
      </div>
    `
    : `
      <button type="button" class="budget-nudge" data-action="go-tab" data-tab="settings">
        <span>Set a monthly budget for daily safe pace</span>
      </button>
    `;

  const dueHtml = dueBills.length > 0
    ? `
      <section class="due-stack" aria-label="Due recurring bills">
        ${dueBills.map(({ bill, dueDate }) => `
          <div class="due-card">
            <div class="due-info">
              <div class="due-badge">${UI_ICONS.repeat}</div>
              <div class="due-text">
                <p class="due-title">${escapeHtml(bill.name)}</p>
                <p class="due-sub tabular">${escapeHtml(formatIDR(bill.amount))} · Due ${escapeHtml(formatShortDate(dueDate))}</p>
              </div>
            </div>
            <div class="due-actions">
              <button type="button" class="btn btn-secondary btn-sm" data-action="skip-recurring" data-id="${escapeHtml(bill.id)}" data-cycle="${escapeHtml(currentCycleKey)}">Skip</button>
              <button type="button" class="btn btn-primary btn-sm" data-action="log-recurring" data-id="${escapeHtml(bill.id)}" data-cycle="${escapeHtml(currentCycleKey)}" data-date="${escapeHtml(todayStr)}">Log</button>
            </div>
          </div>
        `).join('')}
      </section>
    `
    : '';

  const presetsHtml = `
    <section aria-label="Quick presets">
      <div class="section-header" style="margin-bottom:8px">
        <h2 class="section-title">Quick Charms</h2>
        <button type="button" class="section-link" data-action="manage-presets-shortcut">Edit</button>
      </div>
      <div class="preset-strip">
        ${state.presets.map((p) => {
          const cat = getCat(catMap, p.categoryId);
          return `
            <button type="button" class="preset-chip" data-action="quick-log" data-id="${escapeHtml(p.id)}" aria-label="Log ${escapeHtml(p.name)} ${escapeHtml(formatIDR(p.amount))}">
              <span class="preset-icon">
                ${getCategoryIcon(p.icon || cat.icon)}
              </span>
              <span class="preset-meta">
                <span class="preset-name">${escapeHtml(p.name)}</span>
                <span class="preset-amount tabular">${escapeHtml(formatCompactIDR(p.amount))}</span>
              </span>
            </button>
          `;
        }).join('')}
        <button type="button" class="preset-add-chip" data-action="open-preset-modal" aria-label="Add quick preset">
          ${UI_ICONS.plus}
          <span>New</span>
        </button>
      </div>
    </section>
  `;

  const recentHtml = recent.length > 0
    ? `<div class="expense-list">${recent.map((e) => renderExpenseRow(e, catMap, e.date !== todayStr)).join('')}</div>`
    : `
      <div class="glass-card empty-state">
        <div class="empty-state-icon">${getCategoryIcon('moon')}</div>
        <strong>Quiet hearth tonight</strong>
        <p>Tap <b>Add Spending</b> below or choose a quick charm to note your first coin.</p>
      </div>
    `;

  return `
    <header class="top-header">
      <div class="brand-group">
        <div class="brand-mark" aria-hidden="true">${UI_ICONS.moonLogo}</div>
        <div>
          <h1 class="brand-name">Lune</h1>
          <p class="brand-subtitle">Midnight Tavern Ledger</p>
        </div>
      </div>
      <div class="cycle-pill">
        <span class="cycle-pill-dot" aria-hidden="true"></span>
        <span>${escapeHtml(cycleLabel)}</span>
      </div>
    </header>

    <section class="glass-card hero-card" aria-label="Monthly spending summary">
      <div class="tavern-art-wrap" aria-hidden="true">
        <img class="tavern-art-img" src="./icons/tavern-fox.svg" alt="">
      </div>
      <div class="hero-amount-block">
        <div class="hero-eyebrow">
          <span class="eyebrow-star" aria-hidden="true">✦</span>
          <span>Spent this moon</span>
          <span class="eyebrow-star" aria-hidden="true">·</span>
          <span class="tabular">${stats.count} ${stats.count === 1 ? 'entry' : 'entries'}</span>
          <span class="eyebrow-star" aria-hidden="true">✦</span>
        </div>
        <p class="hero-amount tabular"><span class="rp-prefix">Rp</span>${escapeHtml(totalFormatted)}</p>
      </div>
      ${stats.hasBudget ? budgetHtml : `<div class="hero-nudge-wrap">${budgetHtml}</div>`}
      <div class="hero-meta-row">
        <div class="hero-meta-item">
          <span class="hero-meta-label">Today</span>
          <span class="hero-meta-value tabular">${escapeHtml(formatCompactIDR(stats.todayTotal))}</span>
        </div>
        <div class="hero-meta-item">
          <span class="hero-meta-label">Daily avg</span>
          <span class="hero-meta-value tabular">${escapeHtml(formatCompactIDR(stats.dailyAvg))}</span>
        </div>
        <div class="hero-meta-item">
          <span class="hero-meta-label">${stats.hasBudget ? 'Safe / day' : 'Monthly avg'}</span>
          <span class="hero-meta-value tabular ${stats.hasBudget ? tone : ''}">
            ${stats.hasBudget
              ? escapeHtml(formatCompactIDR(stats.safePerDay))
              : escapeHtml(avgMonthly.cycleCount > 0 ? formatCompactIDR(avgMonthly.average) : '—')}
          </span>
        </div>
      </div>
    </section>

    ${dueHtml}
    ${presetsHtml}

    <section aria-label="Recent expenses">
      <div class="section-header" style="margin-bottom:8px">
        <h2 class="section-title">Tonight's Ledger</h2>
        ${stats.items.length > 0 ? `<button type="button" class="section-link" data-action="go-tab" data-tab="history">See all</button>` : ''}
      </div>
      ${recentHtml}
    </section>
  `;
}

export function renderInsightsView(state) {
  const todayStr = toLocalDateStr();
  const cycleStartDay = state.settings.cycleStartDay;
  const currentCycleKey = getCycleForDate(todayStr, cycleStartDay);
  const selectedCycleKey = state.insightsCycleKey || currentCycleKey;
  const stats = computeCycleStats(
    state.expenses,
    selectedCycleKey,
    cycleStartDay,
    state.settings.monthlyBudget,
    todayStr
  );
  const avgMonthly = computeAvgMonthlySpend(state.expenses, cycleStartDay);
  const trend = computeMonthlyTrend(state.expenses, currentCycleKey, 6, cycleStartDay);
  const momTotal = computeMoMTotalDelta(state.expenses, selectedCycleKey, cycleStartDay);
  const breakdown = computeCategoryBreakdownWithMoM(
    state.expenses,
    state.categories,
    selectedCycleKey,
    cycleStartDay
  );
  const scheduledFixed = getScheduledMonthlyFixedTotal(state.recurring);
  const topExpenses = getTopExpenses(stats.items, 3);
  const catMap = getCatMap(state.categories);

  const avgLinePct = trend.avgMonthly > 0
    ? Math.min(92, Math.max(8, Math.round((trend.avgMonthly / trend.scaleMax) * 92)))
    : 0;

  const fixedPct = stats.total > 0 ? Math.round((stats.fixedTotal / stats.total) * 100) : 0;
  const varPct = stats.total > 0 ? 100 - fixedPct : 0;

  const fourthCardLabel = stats.hasBudget && stats.isCurrent ? 'Safe / day' : 'vs Last cycle';
  const fourthCardValue = stats.hasBudget && stats.isCurrent
    ? formatCompactIDR(stats.safePerDay)
    : momTotal.label;
  const fourthCardSub = stats.hasBudget && stats.isCurrent
    ? `${stats.remainingDaysInclusive} ${stats.remainingDaysInclusive === 1 ? 'day' : 'days'} left`
    : momTotal.prevTotal > 0 ? `Prev ${formatCompactIDR(momTotal.prevTotal)}` : 'No prior data';
  const fourthCardTone = stats.hasBudget && stats.isCurrent
    ? budgetTone(stats)
    : momTotal.deltaPct === null
      ? ''
      : momTotal.deltaPct > 0 ? 'is-danger' : momTotal.deltaPct < 0 ? 'is-calm' : '';

  const thirdCard = stats.isCurrent
    ? {
        label: 'Projected end',
        value: formatCompactIDR(stats.projectedEnd),
        sub: stats.hasBudget
          ? (stats.projectedEnd > stats.budget
            ? `${formatCompactIDR(stats.projectedEnd - stats.budget)} over budget`
            : `${formatCompactIDR(stats.budget - stats.projectedEnd)} under budget`)
          : 'Based on daily pace',
        tone: stats.hasBudget && stats.projectedEnd > stats.budget ? 'is-warn' : ''
      }
    : {
        label: 'Highest day',
        value: stats.highestDay ? formatCompactIDR(stats.highestDay.amount) : '—',
        sub: stats.highestDay ? formatShortDate(stats.highestDay.dateStr) : 'No expenses',
        tone: ''
      };

  return `
    <header class="top-header">
      <h1 class="page-title">Insights</h1>
      <div class="cycle-pill tabular">${escapeHtml(formatCompactIDR(stats.total))}</div>
    </header>

    <div class="cycle-switcher" role="group" aria-label="Select cycle">
      <button type="button" class="icon-btn" data-action="shift-insights-cycle" data-delta="-1" aria-label="Previous cycle">
        ${UI_ICONS.chevronLeft}
      </button>
      <div class="cycle-switcher-label">${escapeHtml(formatCycleLabel(selectedCycleKey, cycleStartDay))}</div>
      <button type="button" class="icon-btn" data-action="shift-insights-cycle" data-delta="1" ${selectedCycleKey >= currentCycleKey ? 'disabled' : ''} aria-label="Next cycle">
        ${UI_ICONS.chevronRight}
      </button>
    </div>

    <section class="stat-grid" aria-label="Smart averages and pace">
      <div class="stat-card">
        <span class="stat-label">Avg monthly spend</span>
        <span class="stat-value tabular">${escapeHtml(avgMonthly.cycleCount > 0 ? formatCompactIDR(avgMonthly.average) : '—')}</span>
        <span class="stat-sub">${avgMonthly.cycleCount > 0 ? `across ${avgMonthly.cycleCount} ${avgMonthly.cycleCount === 1 ? 'cycle' : 'cycles'}` : 'Log to calculate'}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Avg daily spend</span>
        <span class="stat-value tabular">${escapeHtml(formatCompactIDR(stats.dailyAvg))}</span>
        <span class="stat-sub">day ${stats.elapsedDays} of ${stats.bounds.totalDays}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">${thirdCard.label}</span>
        <span class="stat-value tabular ${thirdCard.tone}">${escapeHtml(thirdCard.value)}</span>
        <span class="stat-sub">${escapeHtml(thirdCard.sub)}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">${fourthCardLabel}</span>
        <span class="stat-value tabular ${fourthCardTone}">${escapeHtml(fourthCardValue)}</span>
        <span class="stat-sub">${escapeHtml(fourthCardSub)}</span>
      </div>
    </section>

    <section class="glass-card" aria-label="Six month spending trend">
      <div class="section-header">
        <h2 class="section-title">6-Month Trend</h2>
        <span class="muted-note">Tap bar to inspect</span>
      </div>
      <div class="trend-chart">
        ${trend.avgMonthly > 0
          ? `<div class="trend-avg-line" style="bottom:${avgLinePct + 20}px"><span class="trend-avg-tag tabular">Avg ${escapeHtml(formatCompactIDR(trend.avgMonthly))}</span></div>`
          : ''}
        ${trend.bars.map((b) => {
          const pct = b.total > 0 ? Math.max(8, Math.round((b.total / trend.scaleMax) * 100)) : 4;
          const isSelected = b.cycleKey === selectedCycleKey;
          return `
            <button type="button" class="trend-col ${isSelected ? 'is-selected' : ''}" data-action="select-insights-cycle" data-cycle="${escapeHtml(b.cycleKey)}" aria-label="${escapeHtml(b.fullLabel)}: ${escapeHtml(formatIDR(b.total))}">
              <span class="trend-bar-amount tabular">${b.total > 0 ? escapeHtml(formatCompactIDR(b.total)) : ''}</span>
              <span class="trend-bar-wrap">
                <span class="trend-bar" style="height:${pct}%"></span>
              </span>
              <span class="trend-label">${escapeHtml(b.label)}</span>
            </button>
          `;
        }).join('')}
      </div>
    </section>

    <section class="glass-card" aria-label="Fixed versus daily spending">
      <div class="section-header">
        <h2 class="section-title">Fixed vs Daily</h2>
        <span class="muted-note tabular">${scheduledFixed > 0 ? `${escapeHtml(formatCompactIDR(scheduledFixed))}/mo scheduled` : 'No fixed bills set'}</span>
      </div>
      <div class="split-bar">
        <div class="split-seg-fixed" style="width:${fixedPct}%"></div>
        <div class="split-seg-variable" style="width:${varPct}%"></div>
      </div>
      <div class="split-legend">
        <div class="split-legend-item">
          <div class="split-dot-row"><span class="dot dot-fixed"></span><span>Fixed (${fixedPct}%)</span></div>
          <strong class="tabular">${escapeHtml(formatIDR(stats.fixedTotal))}</strong>
        </div>
        <div class="split-legend-item" style="text-align:right">
          <div class="split-dot-row" style="justify-content:flex-end"><span class="dot dot-variable"></span><span>Daily (${varPct}%)</span></div>
          <strong class="tabular">${escapeHtml(formatIDR(stats.variableTotal))}</strong>
        </div>
      </div>
    </section>

    <section class="glass-card" aria-label="Category breakdown">
      <div class="section-header" style="margin-bottom:10px">
        <h2 class="section-title">Categories</h2>
        <span class="muted-note">vs prior cycle</span>
      </div>
      ${breakdown.rows.length > 0
        ? `
          <div class="cat-breakdown-list">
            ${breakdown.rows.map((r) => {
              const deltaClass = r.deltaPct === null
                ? 'is-neutral'
                : r.deltaPct > 0 ? 'is-up' : r.deltaPct < 0 ? 'is-down' : 'is-neutral';
              return `
                <button type="button" class="cat-breakdown-row" data-action="filter-history-category" data-cat="${escapeHtml(r.category.id)}" data-cycle="${escapeHtml(selectedCycleKey)}">
                  <div class="cat-breakdown-top">
                    <div class="cat-breakdown-left">
                      <span class="cat-mini-icon">
                        ${getCategoryIcon(r.category.icon)}
                      </span>
                      <span class="cat-breakdown-name">${escapeHtml(r.category.name)}</span>
                      <span class="muted-note">${r.share}%</span>
                    </div>
                    <div class="cat-breakdown-right">
                      <span class="delta-pill ${deltaClass} tabular">${escapeHtml(r.deltaLabel)}</span>
                      <span class="cat-breakdown-amt tabular">${escapeHtml(formatCompactIDR(r.total))}</span>
                    </div>
                  </div>
                  <div class="cat-bar-track">
                    <div class="cat-bar-fill" style="width:${Math.max(4, r.share)}%;background:${escapeHtml(r.category.color)}"></div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        `
        : `<p class="muted-note">No expenses logged in this cycle yet.</p>`}
    </section>

    ${topExpenses.length > 0
      ? `
        <section aria-label="Top expenses">
          <div class="section-header" style="margin-bottom:8px">
            <h2 class="section-title">Biggest Spends</h2>
          </div>
          <div class="expense-list">
            ${topExpenses.map((e) => renderExpenseRow(e, catMap, true)).join('')}
          </div>
        </section>
      `
      : ''}
  `;
}

export function renderHistoryView(state) {
  const todayStr = toLocalDateStr();
  const cycleStartDay = state.settings.cycleStartDay;
  const currentCycleKey = getCycleForDate(todayStr, cycleStartDay);
  const scope = state.historyScope || 'cycle';
  const cycleKey = state.historyCycleKey || currentCycleKey;
  const query = (state.historyQuery || '').trim().toLowerCase();
  const catFilter = state.historyCategoryId || 'all';
  const catMap = getCatMap(state.categories);

  let pool = scope === 'all'
    ? state.expenses
    : getExpensesInCycle(state.expenses, cycleKey, cycleStartDay);

  if (catFilter !== 'all') {
    pool = pool.filter((e) => (catMap.has(e.categoryId) ? e.categoryId : 'other') === catFilter);
  }

  if (query) {
    pool = pool.filter((e) => {
      const catName = getCat(catMap, e.categoryId).name.toLowerCase();
      const note = String(e.note || '').toLowerCase();
      return note.includes(query) || catName.includes(query);
    });
  }

  const totalFiltered = pool.reduce((sum, e) => sum + (Math.round(Number(e.amount) || 0)), 0);
  const groups = groupExpensesByDate(pool);

  return `
    <header class="top-header">
      <h1 class="page-title">History</h1>
      <div class="segmented" role="group" aria-label="History range">
        <button type="button" class="seg-btn ${scope === 'cycle' ? 'is-active' : ''}" data-action="history-scope" data-scope="cycle">This cycle</button>
        <button type="button" class="seg-btn ${scope === 'all' ? 'is-active' : ''}" data-action="history-scope" data-scope="all">All time</button>
      </div>
    </header>

    ${scope === 'cycle'
      ? `
        <div class="cycle-switcher" role="group" aria-label="Select history cycle">
          <button type="button" class="icon-btn" data-action="shift-history-cycle" data-delta="-1" aria-label="Previous cycle">
            ${UI_ICONS.chevronLeft}
          </button>
          <div class="cycle-switcher-label">${escapeHtml(formatCycleLabel(cycleKey, cycleStartDay))}</div>
          <button type="button" class="icon-btn" data-action="shift-history-cycle" data-delta="1" ${cycleKey >= currentCycleKey ? 'disabled' : ''} aria-label="Next cycle">
            ${UI_ICONS.chevronRight}
          </button>
        </div>
      `
      : ''}

    <div class="search-wrap">
      ${UI_ICONS.search}
      <input
        id="history-search-input"
        type="search"
        class="search-input"
        placeholder="Search note or category…"
        value="${escapeHtml(state.historyQuery || '')}"
        autocomplete="off"
      >
      ${state.historyQuery
        ? `<button type="button" class="search-clear" data-action="clear-search" aria-label="Clear search">${UI_ICONS.close}</button>`
        : ''}
    </div>

    <div class="chip-row" role="group" aria-label="Filter by category">
      <button type="button" class="filter-chip ${catFilter === 'all' ? 'is-active' : ''}" data-action="history-cat" data-cat="all">All</button>
      ${state.categories.map((c) => `
        <button type="button" class="filter-chip ${catFilter === c.id ? 'is-active' : ''}" data-action="history-cat" data-cat="${escapeHtml(c.id)}">
          <span class="filter-chip-dot" style="background:${escapeHtml(c.color)}"></span>
          <span>${escapeHtml(c.name)}</span>
        </button>
      `).join('')}
    </div>

    <div class="summary-strip">
      <span><strong>${pool.length}</strong> ${pool.length === 1 ? 'expense' : 'expenses'}</span>
      <strong class="tabular">${escapeHtml(formatIDR(totalFiltered))}</strong>
    </div>

    ${groups.length > 0
      ? groups.map((g) => `
          <section class="history-group">
            <div class="history-group-header">
              <span class="history-group-date">${escapeHtml(formatDateHeader(g.date))}</span>
              <span class="history-group-total tabular">${escapeHtml(formatIDR(g.total))}</span>
            </div>
            <div class="expense-list">
              ${g.items.map((e) => renderExpenseRow(e, catMap, false)).join('')}
            </div>
          </section>
        `).join('')
      : `
        <div class="glass-card empty-state">
          <div class="empty-state-icon">${UI_ICONS.search}</div>
          <strong>Nothing here yet</strong>
          <p>${query || catFilter !== 'all' ? 'Try clearing your search or category filter.' : 'Logged expenses will appear here grouped by day.'}</p>
        </div>
      `}
  `;
}

export function renderSettingsView(state) {
  const todayStr = toLocalDateStr();
  const cycleStartDay = state.settings.cycleStartDay;
  const currentCycleKey = getCycleForDate(todayStr, cycleStartDay);
  const currentBounds = getCycleBounds(currentCycleKey, cycleStartDay);
  const catMap = getCatMap(state.categories);
  const scheduledFixed = getScheduledMonthlyFixedTotal(state.recurring);

  return `
    <header class="top-header">
      <h1 class="page-title">Settings</h1>
    </header>

    <section class="glass-card">
      <h2 class="settings-card-title"><span>Budget & Monthly Cycle</span></h2>
      <div class="field">
        <label class="field-label" for="setting-budget">Monthly budget limit (IDR, optional)</label>
        <div class="inline-row">
          <input
            id="setting-budget"
            type="text"
            inputmode="numeric"
            class="text-input tabular"
            placeholder="e.g. 3000000"
            value="${state.settings.monthlyBudget > 0 ? escapeHtml(String(state.settings.monthlyBudget)) : ''}"
          >
          <button type="button" class="btn btn-primary" data-action="save-budget">Save</button>
        </div>
        <span class="field-hint">Leave blank or 0 to hide budget progress & safe daily pace.</span>
      </div>
      <div class="field">
        <label class="field-label" for="setting-cycle-day">Cycle start day (1–28)</label>
        <div class="inline-row">
          ${renderSelectShell(
            'setting-cycle-day',
            Array.from({ length: 28 }, (_, i) => i + 1).map((d) => `
              <option value="${d}" ${d === cycleStartDay ? 'selected' : ''}>Day ${d}${d === 1 ? ' (Calendar month)' : ' (Payday cycle)'}</option>
            `).join(''),
            `Day ${cycleStartDay}${cycleStartDay === 1 ? ' (Calendar month)' : ' (Payday cycle)'}`
          )}
        </div>
        <span class="field-hint">Current cycle: ${escapeHtml(formatShortDate(currentBounds.startStr))} – ${escapeHtml(formatShortDate(currentBounds.endStr))}</span>
      </div>
    </section>

    <section class="glass-card" id="section-presets">
      <div class="settings-card-title">
        <span>Quick Presets</span>
        <button type="button" class="btn btn-secondary btn-sm" data-action="open-preset-modal">${UI_ICONS.plus} Add</button>
      </div>
      ${state.presets.length > 0
        ? `
          <div class="manage-list">
            ${state.presets.map((p) => {
              const cat = getCat(catMap, p.categoryId);
              return `
                <div class="manage-item">
                  <div class="manage-item-left">
                    <span class="cat-mini-icon">${getCategoryIcon(p.icon || cat.icon)}</span>
                    <div class="manage-item-info">
                      <div class="manage-item-title">${escapeHtml(p.name)}</div>
                      <div class="manage-item-sub tabular">${escapeHtml(formatIDR(p.amount))} · ${escapeHtml(cat.name)}</div>
                    </div>
                  </div>
                  <div class="inline-row" style="gap:4px">
                    <button type="button" class="icon-btn" data-action="open-preset-modal" data-id="${escapeHtml(p.id)}" aria-label="Edit ${escapeHtml(p.name)}">${UI_ICONS.edit}</button>
                    <button type="button" class="icon-btn" data-action="delete-preset" data-id="${escapeHtml(p.id)}" aria-label="Delete ${escapeHtml(p.name)}">${UI_ICONS.trash}</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `
        : `<p class="muted-note">No quick presets yet. Add frequent buys like Kopi or Parkir for 1-tap logging.</p>`}
    </section>

    <section class="glass-card" id="section-recurring">
      <div class="settings-card-title">
        <span>Recurring Fixed Bills</span>
        <button type="button" class="btn btn-secondary btn-sm" data-action="open-recurring-modal">${UI_ICONS.plus} Add</button>
      </div>
      ${scheduledFixed > 0 ? `<p class="muted-note" style="margin-bottom:10px">Scheduled total: <strong class="tabular" style="color:var(--ink-primary)">${escapeHtml(formatIDR(scheduledFixed))}</strong> / month</p>` : ''}
      ${state.recurring.length > 0
        ? `
          <div class="manage-list">
            ${state.recurring.map((r) => {
              const cat = getCat(catMap, r.categoryId);
              const statusInfo = getRecurringStatusForCycle(r, state.recurringActions, currentCycleKey, cycleStartDay, todayStr);
              const badgeLabel = statusInfo.status === 'logged' ? 'Logged'
                : statusInfo.status === 'skipped' ? 'Skipped'
                : statusInfo.status === 'due' ? 'Due'
                : statusInfo.status === 'paused' ? 'Paused'
                : `Due ${formatShortDate(statusInfo.dueDate)}`;
              return `
                <div class="manage-item">
                  <div class="manage-item-left">
                    <span class="cat-mini-icon">${getCategoryIcon(cat.icon)}</span>
                    <div class="manage-item-info">
                      <div class="manage-item-title">${escapeHtml(r.name)}</div>
                      <div class="manage-item-sub">
                        <span class="tabular">${escapeHtml(formatIDR(r.amount))} · Day ${r.dueDay}</span>
                        <span class="status-badge is-${statusInfo.status}">${escapeHtml(badgeLabel)}</span>
                      </div>
                    </div>
                  </div>
                  <div class="inline-row" style="gap:2px">
                    ${statusInfo.status === 'skipped'
                      ? `<button type="button" class="btn btn-ghost btn-sm" data-action="unskip-recurring" data-id="${escapeHtml(r.id)}" data-cycle="${escapeHtml(currentCycleKey)}">Undo</button>`
                      : statusInfo.status === 'due'
                        ? `<button type="button" class="btn btn-primary btn-sm" data-action="log-recurring" data-id="${escapeHtml(r.id)}" data-cycle="${escapeHtml(currentCycleKey)}" data-date="${escapeHtml(todayStr)}">Log</button>`
                        : ''}
                    <button type="button" class="icon-btn" data-action="open-recurring-modal" data-id="${escapeHtml(r.id)}" aria-label="Edit ${escapeHtml(r.name)}">${UI_ICONS.edit}</button>
                    <button type="button" class="icon-btn" data-action="delete-recurring" data-id="${escapeHtml(r.id)}" aria-label="Delete ${escapeHtml(r.name)}">${UI_ICONS.trash}</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `
        : `<p class="muted-note">Track subscriptions and monthly bills (Spotify, Wi-Fi, gym). When due, a 1-tap banner appears on Today.</p>`}
    </section>

    <section class="glass-card" id="section-categories">
      <div class="settings-card-title">
        <span>Categories</span>
        <button type="button" class="btn btn-secondary btn-sm" data-action="open-category-modal">${UI_ICONS.plus} Add</button>
      </div>
      <div class="manage-list">
        ${state.categories.map((c) => `
          <div class="manage-item">
            <div class="manage-item-left">
              <span class="cat-mini-icon">${getCategoryIcon(c.icon)}</span>
              <div class="manage-item-info">
                <div class="manage-item-title">${escapeHtml(c.name)}</div>
              </div>
            </div>
            <div class="inline-row" style="gap:4px">
              <button type="button" class="icon-btn" data-action="open-category-modal" data-id="${escapeHtml(c.id)}" aria-label="Edit ${escapeHtml(c.name)}">${UI_ICONS.edit}</button>
              ${c.id !== 'other'
                ? `<button type="button" class="icon-btn" data-action="delete-category" data-id="${escapeHtml(c.id)}" aria-label="Delete ${escapeHtml(c.name)}">${UI_ICONS.trash}</button>`
                : ''}
            </div>
          </div>
        `).join('')}
      </div>
    </section>

    <section class="glass-card" id="section-data">
      <h2 class="settings-card-title"><span>Data & Backup</span></h2>
      <div class="storage-pill">
        ${UI_ICONS.shield}
        <span>Stored 100% locally on this device · <strong>${state.expenses.length}</strong> ${state.expenses.length === 1 ? 'expense' : 'expenses'} saved${state.persisted ? ' · Protected' : ''}</span>
      </div>
      <div class="data-grid">
        <button type="button" class="btn btn-secondary" data-action="export-csv-cycle">${UI_ICONS.download} Cycle CSV</button>
        <button type="button" class="btn btn-secondary" data-action="export-csv-all">${UI_ICONS.download} All CSV</button>
        <button type="button" class="btn btn-secondary" data-action="export-backup">${UI_ICONS.download} Save Backup</button>
        <button type="button" class="btn btn-secondary" data-action="import-backup">${UI_ICONS.upload} Restore</button>
      </div>
      <p class="muted-note" style="margin-top:10px">CSV opens cleanly in Excel or Google Sheets. Backup saves all expenses, categories, presets, recurring bills, and settings.</p>
      <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border-subtle)">
        <button type="button" class="btn btn-danger btn-block" data-action="confirm-clear-data">${UI_ICONS.trash} Clear All Data</button>
      </div>
    </section>
  `;
}

export function renderExpenseSheet(draft, categories) {
  const todayStr = toLocalDateStr();
  const yesterdayStr = getYesterdayStr(todayStr);
  const isEditing = Boolean(draft.editingId);
  const amountVal = Number(draft.digits || 0);
  const formattedDigits = formatRawDigits(draft.digits);

  return `
    <div class="sheet-inner">
      <div class="sheet-handle" aria-hidden="true"></div>
      <div class="sheet-header">
        <h2 id="expense-sheet-title" class="sheet-title">${isEditing ? 'Edit Expense' : 'Add Spending'}</h2>
        <div class="inline-row" style="gap:4px">
          ${isEditing
            ? `<button type="button" class="icon-btn" style="color:var(--status-danger)" data-action="delete-editing-expense" aria-label="Delete expense">${UI_ICONS.trash}</button>`
            : ''}
          <button type="button" class="icon-btn" data-action="close-expense-sheet" aria-label="Close">${UI_ICONS.close}</button>
        </div>
      </div>

      <div class="amount-display" aria-live="polite">
        <div id="sheet-amount-value" class="amount-display-value tabular ${amountVal === 0 ? 'is-zero' : ''}">
          <span class="rp-prefix">Rp</span>${escapeHtml(formattedDigits)}
        </div>
      </div>

      <div class="sheet-cat-strip" role="group" aria-label="Select category">
        ${categories.map((c) => {
          const selected = c.id === draft.categoryId;
          return `
            <button type="button" class="cat-pick-chip ${selected ? 'is-selected' : ''}" data-action="sheet-cat" data-cat="${escapeHtml(c.id)}">
              <span style="display:grid;place-items:center">${getCategoryIcon(c.icon)}</span>
              <span>${escapeHtml(c.name)}</span>
            </button>
          `;
        }).join('')}
      </div>

      <div class="sheet-meta-row">
        <input
          id="sheet-note-input"
          type="text"
          class="text-input"
          style="min-height:40px;font-size:13.5px"
          placeholder="Add a note…"
          value="${escapeHtml(draft.note || '')}"
          maxlength="80"
          autocomplete="off"
        >
        <div class="date-pills">
          <button type="button" class="date-chip ${draft.date === todayStr ? 'is-active' : ''}" data-action="sheet-date" data-date="${todayStr}">Today</button>
          <button type="button" class="date-chip ${draft.date === yesterdayStr ? 'is-active' : ''}" data-action="sheet-date" data-date="${yesterdayStr}">Yest</button>
          <label class="date-input-compact ${draft.date !== todayStr && draft.date !== yesterdayStr ? 'date-chip is-active' : ''}" title="Pick date">
            ${UI_ICONS.calendar}
            <input id="sheet-date-picker" type="date" value="${escapeHtml(draft.date)}" aria-label="Pick expense date">
          </label>
        </div>
      </div>

      <div class="numpad" role="group" aria-label="Amount numpad">
        <button type="button" class="num-key" data-key="1">1</button>
        <button type="button" class="num-key" data-key="2">2</button>
        <button type="button" class="num-key" data-key="3">3</button>
        <button type="button" class="num-key is-fn" data-key="BACK" aria-label="Backspace">${UI_ICONS.backspace}</button>

        <button type="button" class="num-key" data-key="4">4</button>
        <button type="button" class="num-key" data-key="5">5</button>
        <button type="button" class="num-key" data-key="6">6</button>
        <button type="button" class="num-key is-fn" data-key="CLEAR" aria-label="Clear amount">C</button>

        <button type="button" class="num-key" data-key="7">7</button>
        <button type="button" class="num-key" data-key="8">8</button>
        <button type="button" class="num-key" data-key="9">9</button>
        <button type="button" class="num-key is-zeros" data-key="000">000</button>

        <button type="button" class="num-key" data-key="0">0</button>
        <button type="button" class="num-key is-zeros" data-key="00">00</button>
        <button type="button" id="sheet-save-btn" class="num-key is-save" data-action="save-expense" ${amountVal <= 0 ? 'disabled' : ''}>
          ${isEditing ? 'Update' : 'Save'}
        </button>
      </div>
    </div>
  `;
}

export function renderPresetModal(existing, categories) {
  const isEdit = Boolean(existing);
  const selectedCat = existing?.categoryId || categories[0]?.id || 'food';
  const catFallback = categories.find((c) => c.id === selectedCat)?.icon || 'sparkles';
  const selectedIcon = existing?.icon || catFallback;
  const iconKeys = Object.keys(CATEGORY_ICONS);
  return `
    <div class="sheet-inner">
      <div class="sheet-handle" aria-hidden="true"></div>
      <div class="sheet-header">
        <h2 id="manage-sheet-title" class="sheet-title">${isEdit ? 'Edit Quick Charm' : 'New Quick Charm'}</h2>
        <button type="button" class="icon-btn" data-action="close-manage-sheet" aria-label="Close">${UI_ICONS.close}</button>
      </div>
      <form id="preset-form" data-id="${escapeHtml(existing?.id || '')}">
        <div class="field">
          <label class="field-label" for="preset-name">Name</label>
          <input id="preset-name" class="text-input" type="text" required maxlength="32" placeholder="e.g. Ojek, Kopi Susu" value="${escapeHtml(existing?.name || '')}">
        </div>
        <div class="field">
          <label class="field-label" for="preset-amount">Amount (IDR)</label>
          <input id="preset-amount" class="text-input tabular" type="number" inputmode="numeric" required min="1" step="1" placeholder="25000" value="${existing?.amount ? escapeHtml(String(existing.amount)) : ''}">
        </div>
        <div class="field">
          <label class="field-label" for="preset-category">Category</label>
          ${renderSelectShell(
            'preset-category',
            categories.map((c) => `<option value="${escapeHtml(c.id)}" ${c.id === selectedCat ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join(''),
            categories.find((c) => c.id === selectedCat)?.name || 'Other'
          )}
        </div>
        <div class="field">
          <span class="field-label">Charm icon</span>
          <div class="icon-picker-grid">
            ${iconKeys.map((key) => `
              <button type="button" class="icon-pick-btn ${key === selectedIcon ? 'is-selected' : ''}" data-action="pick-preset-icon" data-icon="${key}" aria-label="Pick ${key} icon">
                ${CATEGORY_ICONS[key]}
              </button>
            `).join('')}
          </div>
          <input id="preset-icon-value" type="hidden" value="${escapeHtml(selectedIcon)}">
        </div>
        <div class="field">
          <label class="field-label" for="preset-note">Default note (optional)</label>
          <input id="preset-note" class="text-input" type="text" maxlength="60" placeholder="Defaults to charm name" value="${escapeHtml(existing?.note || '')}">
        </div>
        <div class="inline-row" style="margin-top:16px">
          <button type="button" class="btn btn-secondary" style="flex:1" data-action="close-manage-sheet">Cancel</button>
          <button type="submit" class="btn btn-primary" style="flex:2">Save Charm</button>
        </div>
      </form>
    </div>
  `;
}

export function renderRecurringModal(existing, categories) {
  const isEdit = Boolean(existing);
  const selectedCat = existing?.categoryId || 'bills';
  const dueDay = existing?.dueDay || 1;
  const active = existing ? existing.active !== false : true;
  return `
    <div class="sheet-inner">
      <div class="sheet-handle" aria-hidden="true"></div>
      <div class="sheet-header">
        <h2 id="manage-sheet-title" class="sheet-title">${isEdit ? 'Edit Recurring Bill' : 'New Recurring Bill'}</h2>
        <button type="button" class="icon-btn" data-action="close-manage-sheet" aria-label="Close">${UI_ICONS.close}</button>
      </div>
      <form id="recurring-form" data-id="${escapeHtml(existing?.id || '')}">
        <div class="field">
          <label class="field-label" for="rec-name">Bill name</label>
          <input id="rec-name" class="text-input" type="text" required maxlength="40" placeholder="e.g. Spotify, Wi-Fi, Gym" value="${escapeHtml(existing?.name || '')}">
        </div>
        <div class="field">
          <label class="field-label" for="rec-amount">Amount (IDR)</label>
          <input id="rec-amount" class="text-input tabular" type="number" inputmode="numeric" required min="1" step="1" placeholder="54990" value="${existing?.amount ? escapeHtml(String(existing.amount)) : ''}">
        </div>
        <div class="field">
          <label class="field-label" for="rec-category">Category</label>
          ${renderSelectShell(
            'rec-category',
            categories.map((c) => `<option value="${escapeHtml(c.id)}" ${c.id === selectedCat ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join(''),
            categories.find((c) => c.id === selectedCat)?.name || 'Other'
          )}
        </div>
        <div class="field">
          <label class="field-label" for="rec-due-day">Due day each month (1–28)</label>
          ${renderSelectShell(
            'rec-due-day',
            Array.from({ length: 28 }, (_, i) => i + 1).map((d) => `<option value="${d}" ${d === dueDay ? 'selected' : ''}>Day ${d}</option>`).join(''),
            `Day ${dueDay}`
          )}
        </div>
        <label class="checkbox-row" style="margin-top:12px">
          <input id="rec-active" type="checkbox" ${active ? 'checked' : ''}>
          <span>Active (prompt me on Today when due)</span>
        </label>
        <div class="inline-row" style="margin-top:16px">
          <button type="button" class="btn btn-secondary" style="flex:1" data-action="close-manage-sheet">Cancel</button>
          <button type="submit" class="btn btn-primary" style="flex:2">Save Bill</button>
        </div>
      </form>
    </div>
  `;
}

export function renderCategoryModal(existing) {
  const isEdit = Boolean(existing);
  const selectedIcon = existing?.icon || 'sparkles';
  const selectedColor = existing?.color || DREAMY_COLORS[0];
  const iconKeys = Object.keys(CATEGORY_ICONS);

  return `
    <div class="sheet-inner">
      <div class="sheet-handle" aria-hidden="true"></div>
      <div class="sheet-header">
        <h2 id="manage-sheet-title" class="sheet-title">${isEdit ? 'Edit Category' : 'New Category'}</h2>
        <button type="button" class="icon-btn" data-action="close-manage-sheet" aria-label="Close">${UI_ICONS.close}</button>
      </div>
      <form id="category-form" data-id="${escapeHtml(existing?.id || '')}">
        <div class="field">
          <label class="field-label" for="cat-name">Name</label>
          <input id="cat-name" class="text-input" type="text" required maxlength="24" placeholder="e.g. Skincare, Pets" value="${escapeHtml(existing?.name || '')}">
        </div>
        <div class="field">
          <span class="field-label">Color</span>
          <div class="color-picker-row">
            ${DREAMY_COLORS.map((hex) => `
              <button type="button" class="color-swatch ${hex.toLowerCase() === selectedColor.toLowerCase() ? 'is-selected' : ''}" data-action="pick-cat-color" data-color="${hex}" style="background:${hex}" aria-label="Pick color ${hex}"></button>
            `).join('')}
          </div>
          <input id="cat-color-value" type="hidden" value="${escapeHtml(selectedColor)}">
        </div>
        <div class="field">
          <span class="field-label">Icon</span>
          <div class="icon-picker-grid">
            ${iconKeys.map((key) => `
              <button type="button" class="icon-pick-btn ${key === selectedIcon ? 'is-selected' : ''}" data-action="pick-cat-icon" data-icon="${key}" aria-label="Pick ${key} icon">
                ${CATEGORY_ICONS[key]}
              </button>
            `).join('')}
          </div>
          <input id="cat-icon-value" type="hidden" value="${escapeHtml(selectedIcon)}">
        </div>
        <div class="inline-row" style="margin-top:16px">
          <button type="button" class="btn btn-secondary" style="flex:1" data-action="close-manage-sheet">Cancel</button>
          <button type="submit" class="btn btn-primary" style="flex:2">Save Category</button>
        </div>
      </form>
    </div>
  `;
}

export function renderRestorePreviewModal(validated) {
  const { summary, exportedAt } = validated;
  const dateLabel = exportedAt ? new Date(exportedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : 'Unknown date';
  return `
    <div class="sheet-inner">
      <div class="sheet-handle" aria-hidden="true"></div>
      <div class="sheet-header">
        <h2 id="manage-sheet-title" class="sheet-title">Restore Backup?</h2>
        <button type="button" class="icon-btn" data-action="close-manage-sheet" aria-label="Close">${UI_ICONS.close}</button>
      </div>
      <p class="muted-note">This will replace your current local data with this backup (exported ${escapeHtml(dateLabel)}):</p>
      <div class="stat-grid">
        <div class="stat-card"><span class="stat-label">Expenses</span><span class="stat-value tabular">${summary.expenses}</span></div>
        <div class="stat-card"><span class="stat-label">Categories</span><span class="stat-value tabular">${summary.categories}</span></div>
        <div class="stat-card"><span class="stat-label">Presets</span><span class="stat-value tabular">${summary.presets}</span></div>
        <div class="stat-card"><span class="stat-label">Recurring bills</span><span class="stat-value tabular">${summary.recurring}</span></div>
      </div>
      <div class="inline-row" style="margin-top:12px">
        <button type="button" class="btn btn-secondary" style="flex:1" data-action="close-manage-sheet">Cancel</button>
        <button type="button" class="btn btn-primary" style="flex:2" data-action="confirm-restore-backup">Restore Now</button>
      </div>
    </div>
  `;
}

export function renderClearConfirmModal() {
  return `
    <div class="sheet-inner">
      <div class="sheet-handle" aria-hidden="true"></div>
      <div class="sheet-header">
        <h2 id="manage-sheet-title" class="sheet-title">Clear All Data?</h2>
        <button type="button" class="icon-btn" data-action="close-manage-sheet" aria-label="Close">${UI_ICONS.close}</button>
      </div>
      <p class="muted-note">This permanently removes all logged expenses, custom categories, presets, recurring bills, and settings from this device. Consider saving a Backup first.</p>
      <div class="inline-row" style="margin-top:12px">
        <button type="button" class="btn btn-secondary" style="flex:1" data-action="close-manage-sheet">Cancel</button>
        <button type="button" class="btn btn-danger" style="flex:1.4" data-action="execute-clear-data">Yes, Clear All</button>
      </div>
    </div>
  `;
}
