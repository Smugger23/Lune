// Lune — Main Application Controller

import { UI_ICONS } from './icons.js';
import {
  escapeHtml,
  formatIDR,
  formatRawDigits,
  toLocalDateStr
} from './format.js';
import {
  clampCycleStartDay,
  getCycleForDate,
  getExpensesInCycle,
  shiftCycleKey
} from './analytics.js';
import {
  clearAllData,
  createId,
  deleteCategory,
  deleteExpense,
  deletePreset,
  deleteRecurring,
  deleteRecurringAction,
  exportSnapshot,
  initDB,
  loadAllState,
  logRecurringBill,
  putCategory,
  putExpense,
  putPreset,
  putRecurring,
  putRecurringAction,
  restoreExpenseWithAction,
  restoreSnapshot,
  saveSettings
} from './db.js';
import {
  downloadBackupJSON,
  downloadCSV,
  validateBackupJSON
} from './export.js';
import {
  renderCategoryModal,
  renderClearConfirmModal,
  renderExpenseSheet,
  renderHistoryView,
  renderInsightsView,
  renderPresetModal,
  renderRecurringModal,
  renderRestorePreviewModal,
  renderSettingsView,
  renderTodayView
} from './ui.js';

const MAX_DIGITS = 11;

const appView = document.getElementById('app-view');
const fabAdd = document.getElementById('fab-add');
const expenseDialog = document.getElementById('expense-dialog');
const manageDialog = document.getElementById('manage-dialog');
const restoreFileInput = document.getElementById('restore-file-input');
const toastRegion = document.getElementById('toast-region');

const state = {
  tab: 'today',
  expenses: [],
  categories: [],
  presets: [],
  recurring: [],
  recurringActions: [],
  settings: {
    monthlyBudget: 0,
    cycleStartDay: 1,
    lastCategoryId: 'food'
  },
  persisted: false,
  insightsCycleKey: null,
  historyScope: 'cycle',
  historyCycleKey: null,
  historyQuery: '',
  historyCategoryId: 'all'
};

let expenseDraft = null;
let pendingRestore = null;
let toastTimer = null;

function haptic() {
  try {
    navigator.vibrate?.(8);
  } catch {
    // Ignore unsupported vibration APIs
  }
}

function hydrateStaticChrome() {
  const fabPlus = document.querySelector('.fab-plus');
  if (fabPlus) fabPlus.innerHTML = UI_ICONS.plus;
  document.querySelectorAll('.nav-icon[data-icon]').forEach((el) => {
    const key = el.getAttribute('data-icon');
    if (UI_ICONS[key]) el.innerHTML = UI_ICONS[key];
  });
}

function updateNavActive() {
  document.querySelectorAll('.nav-btn[data-tab]').forEach((btn) => {
    const active = btn.getAttribute('data-tab') === state.tab;
    btn.classList.toggle('is-active', active);
    if (active) {
      btn.setAttribute('aria-current', 'page');
    } else {
      btn.removeAttribute('aria-current');
    }
  });
}

function render(preserveScroll = false) {
  const prevScrollY = window.scrollY;
  updateNavActive();

  if (state.tab === 'today') {
    appView.innerHTML = renderTodayView(state);
  } else if (state.tab === 'insights') {
    appView.innerHTML = renderInsightsView(state);
  } else if (state.tab === 'history') {
    appView.innerHTML = renderHistoryView(state);
  } else if (state.tab === 'settings') {
    appView.innerHTML = renderSettingsView(state);
  }

  if (preserveScroll) {
    window.scrollTo({ top: prevScrollY, behavior: 'instant' });
  }
}

function switchTab(tab, options = {}) {
  state.tab = tab;
  if (options.scrollTo) {
    render(false);
    requestAnimationFrame(() => {
      document.getElementById(options.scrollTo)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return;
  }
  render(false);
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function showToast(message, action = null, durationMs = 4500) {
  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }

  toastRegion.innerHTML = '';
  const toast = document.createElement('div');
  toast.className = 'toast';

  const msgSpan = document.createElement('span');
  msgSpan.textContent = message;
  toast.appendChild(msgSpan);

  if (action && typeof action.onClick === 'function') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toast-action';
    btn.innerHTML = `${action.icon || UI_ICONS.undo}<span>${escapeHtml(action.label || 'Undo')}</span>`;
    btn.addEventListener('click', async () => {
      dismissToast();
      await action.onClick();
    });
    toast.appendChild(btn);
  }

  toastRegion.appendChild(toast);
  toastTimer = setTimeout(dismissToast, durationMs);
}

function dismissToast() {
  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }
  toastRegion.innerHTML = '';
}

async function reloadState() {
  const fresh = await loadAllState();
  state.expenses = fresh.expenses;
  state.categories = fresh.categories;
  state.presets = fresh.presets;
  state.recurring = fresh.recurring;
  state.recurringActions = fresh.recurringActions;
  state.settings = fresh.settings;

  const currentCycle = getCycleForDate(toLocalDateStr(), state.settings.cycleStartDay);
  if (!state.insightsCycleKey) state.insightsCycleKey = currentCycle;
  if (!state.historyCycleKey) state.historyCycleKey = currentCycle;
}

// =========================================================
// Expense Bottom Sheet
// =========================================================

function openExpenseSheet(existing = null) {
  haptic();
  const validLastCat = state.categories.some((c) => c.id === state.settings.lastCategoryId)
    ? state.settings.lastCategoryId
    : (state.categories[0]?.id || 'other');

  expenseDraft = existing
    ? {
        editingId: existing.id,
        digits: String(Math.round(Number(existing.amount) || 0)),
        categoryId: state.categories.some((c) => c.id === existing.categoryId) ? existing.categoryId : 'other',
        note: existing.note || '',
        date: existing.date,
        createdAt: existing.createdAt,
        type: existing.type || 'variable',
        recurringId: existing.recurringId || null,
        cycleKey: existing.cycleKey || null
      }
    : {
        editingId: null,
        digits: '',
        categoryId: validLastCat,
        note: '',
        date: toLocalDateStr(),
        createdAt: null,
        type: 'variable',
        recurringId: null,
        cycleKey: null
      };

  expenseDialog.innerHTML = renderExpenseSheet(expenseDraft, state.categories);
  if (!expenseDialog.open) {
    expenseDialog.showModal();
  }
}

function closeExpenseSheet() {
  if (expenseDialog.open) {
    expenseDialog.close();
  }
  expenseDraft = null;
}

function updateSheetAmountDOM() {
  if (!expenseDraft) return;
  const valEl = document.getElementById('sheet-amount-value');
  const saveBtn = document.getElementById('sheet-save-btn');
  const numericVal = Number(expenseDraft.digits || 0);
  if (valEl) {
    valEl.classList.toggle('is-zero', numericVal === 0);
    valEl.innerHTML = `<span class="rp-prefix">Rp</span>${escapeHtml(formatRawDigits(expenseDraft.digits))}`;
  }
  if (saveBtn) {
    saveBtn.disabled = numericVal <= 0;
  }
}

function applyNumpadKey(key) {
  if (!expenseDraft) return;
  haptic();

  if (key === 'CLEAR') {
    expenseDraft.digits = '';
  } else if (key === 'BACK') {
    expenseDraft.digits = expenseDraft.digits.slice(0, -1);
  } else if (/^\d+$/.test(key)) {
    const next = (expenseDraft.digits + key).replace(/^0+/, '');
    if (next.length <= MAX_DIGITS) {
      expenseDraft.digits = next;
    }
  }
  updateSheetAmountDOM();
}

async function saveExpenseDraft() {
  if (!expenseDraft) return;
  const amount = Math.round(Number(expenseDraft.digits) || 0);
  if (amount <= 0) return;

  const noteInput = document.getElementById('sheet-note-input');
  const note = noteInput ? noteInput.value.trim() : expenseDraft.note;
  const isEditing = Boolean(expenseDraft.editingId);

  const payload = {
    id: expenseDraft.editingId || createId('exp'),
    amount,
    categoryId: expenseDraft.categoryId,
    note,
    date: expenseDraft.date || toLocalDateStr(),
    createdAt: expenseDraft.createdAt || Date.now(),
    type: expenseDraft.type || 'variable',
    recurringId: expenseDraft.recurringId || null,
    cycleKey: expenseDraft.cycleKey || null
  };

  await putExpense(payload);
  if (!isEditing) {
    await saveSettings({ lastCategoryId: payload.categoryId });
  }
  await reloadState();
  closeExpenseSheet();
  render(isEditing);
  showToast(isEditing ? 'Expense updated' : `Saved ${formatIDR(amount)}`);
}

async function handleDeleteEditingExpense() {
  if (!expenseDraft?.editingId) return;
  const target = state.expenses.find((e) => e.id === expenseDraft.editingId);
  if (!target) return;

  const { expense, removedAction } = await deleteExpense(target);
  await reloadState();
  closeExpenseSheet();
  render(true);

  showToast(`Deleted ${formatIDR(expense.amount)}`, {
    label: 'Undo',
    onClick: async () => {
      await restoreExpenseWithAction(expense, removedAction);
      await reloadState();
      render(true);
      showToast('Expense restored');
    }
  }, 5500);
}

// =========================================================
// Quick Presets & Recurring Bills
// =========================================================

async function handleQuickLogPreset(presetId) {
  const preset = state.presets.find((p) => p.id === presetId);
  if (!preset) return;
  haptic();

  const saved = await putExpense({
    id: createId('exp'),
    amount: preset.amount,
    categoryId: state.categories.some((c) => c.id === preset.categoryId) ? preset.categoryId : 'other',
    note: preset.note || preset.name,
    date: toLocalDateStr(),
    createdAt: Date.now(),
    type: 'variable'
  });
  await reloadState();
  render(true);

  showToast(`Logged ${preset.name} · ${formatIDR(preset.amount)}`, {
    label: 'Undo',
    onClick: async () => {
      await deleteExpense(saved);
      await reloadState();
      render(true);
      showToast('Entry undone');
    }
  }, 5000);
}

async function handleLogRecurring(billId, cycleKey, dateStr) {
  const bill = state.recurring.find((r) => r.id === billId);
  if (!bill) return;
  haptic();

  const { expense } = await logRecurringBill(bill, cycleKey, dateStr || toLocalDateStr());
  await reloadState();
  render(true);

  showToast(`Logged ${bill.name} · ${formatIDR(bill.amount)}`, {
    label: 'Undo',
    onClick: async () => {
      await deleteExpense(expense);
      await reloadState();
      render(true);
    }
  }, 5000);
}

async function handleSkipRecurring(billId, cycleKey) {
  const bill = state.recurring.find((r) => r.id === billId);
  if (!bill) return;
  haptic();

  const actionId = `${bill.id}__${cycleKey}`;
  await putRecurringAction({
    id: actionId,
    recurringId: bill.id,
    cycleKey,
    status: 'skipped',
    expenseId: null,
    timestamp: Date.now()
  });
  await reloadState();
  render(true);

  showToast(`Skipped ${bill.name} for this cycle`, {
    label: 'Undo',
    onClick: async () => {
      await deleteRecurringAction(actionId);
      await reloadState();
      render(true);
    }
  }, 5000);
}

// =========================================================
// Manage Modals
// =========================================================

function openManageModal(html) {
  manageDialog.innerHTML = html;
  if (!manageDialog.open) {
    manageDialog.showModal();
  }
}

function closeManageModal() {
  if (manageDialog.open) {
    manageDialog.close();
  }
  pendingRestore = null;
}

// =========================================================
// Global Event Delegation
// =========================================================

function bindEvents() {
  // Bottom nav tabs
  document.querySelectorAll('.nav-btn[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      haptic();
      switchTab(btn.getAttribute('data-tab'));
    });
  });

  // Floating Add Spending button
  fabAdd.addEventListener('click', () => openExpenseSheet(null));

  // Backdrop click dismissal for native dialogs
  [expenseDialog, manageDialog].forEach((dlg) => {
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) {
        if (dlg === expenseDialog) closeExpenseSheet();
        else closeManageModal();
      }
    });
  });

  expenseDialog.addEventListener('cancel', () => {
    expenseDraft = null;
  });

  // Physical keyboard support inside Add/Edit Expense dialog
  document.addEventListener('keydown', (e) => {
    if (!expenseDialog.open || !expenseDraft) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
      if (e.key === 'Enter' && document.activeElement.id === 'sheet-note-input') {
        e.preventDefault();
        saveExpenseDraft();
      }
      return;
    }

    if (/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      applyNumpadKey(e.key);
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      applyNumpadKey('BACK');
    } else if (e.key === 'Delete') {
      e.preventDefault();
      applyNumpadKey('CLEAR');
    } else if (e.key === 'Enter') {
      e.preventDefault();
      saveExpenseDraft();
    }
  });

  // Delegated clicks inside app view
  appView.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-action');
    const id = btn.getAttribute('data-id');

    switch (action) {
      case 'go-tab':
        switchTab(btn.getAttribute('data-tab'));
        break;
      case 'manage-presets-shortcut':
        switchTab('settings', { scrollTo: 'section-presets' });
        break;
      case 'edit-expense': {
        const exp = state.expenses.find((x) => x.id === id);
        if (exp) openExpenseSheet(exp);
        break;
      }
      case 'quick-log':
        await handleQuickLogPreset(id);
        break;
      case 'log-recurring':
        await handleLogRecurring(id, btn.getAttribute('data-cycle'), btn.getAttribute('data-date'));
        break;
      case 'skip-recurring':
        await handleSkipRecurring(id, btn.getAttribute('data-cycle'));
        break;
      case 'unskip-recurring':
        await deleteRecurringAction(`${id}__${btn.getAttribute('data-cycle')}`);
        await reloadState();
        render(true);
        showToast('Bill moved back to due');
        break;
      case 'shift-insights-cycle': {
        const delta = Number(btn.getAttribute('data-delta')) || 0;
        const current = getCycleForDate(toLocalDateStr(), state.settings.cycleStartDay);
        const next = shiftCycleKey(state.insightsCycleKey || current, delta);
        if (next <= current) {
          state.insightsCycleKey = next;
          render(true);
        }
        break;
      }
      case 'select-insights-cycle':
        state.insightsCycleKey = btn.getAttribute('data-cycle');
        render(true);
        break;
      case 'filter-history-category':
        state.historyScope = 'cycle';
        state.historyCycleKey = btn.getAttribute('data-cycle');
        state.historyCategoryId = btn.getAttribute('data-cat');
        state.historyQuery = '';
        switchTab('history');
        break;
      case 'history-scope':
        state.historyScope = btn.getAttribute('data-scope');
        render(true);
        break;
      case 'shift-history-cycle': {
        const delta = Number(btn.getAttribute('data-delta')) || 0;
        const current = getCycleForDate(toLocalDateStr(), state.settings.cycleStartDay);
        const next = shiftCycleKey(state.historyCycleKey || current, delta);
        if (next <= current) {
          state.historyCycleKey = next;
          render(true);
        }
        break;
      }
      case 'history-cat':
        state.historyCategoryId = btn.getAttribute('data-cat');
        render(true);
        break;
      case 'clear-search':
        state.historyQuery = '';
        render(true);
        document.getElementById('history-search-input')?.focus();
        break;
      case 'save-budget': {
        const input = document.getElementById('setting-budget');
        const cleaned = String(input?.value || '').replace(/\D/g, '');
        const budget = cleaned ? Math.round(Number(cleaned)) : 0;
        await saveSettings({ monthlyBudget: budget });
        await reloadState();
        render(true);
        showToast(budget > 0 ? `Budget set to ${formatIDR(budget)}` : 'Budget limit cleared');
        break;
      }
      case 'open-preset-modal': {
        const existing = id ? state.presets.find((p) => p.id === id) : null;
        openManageModal(renderPresetModal(existing, state.categories));
        break;
      }
      case 'delete-preset':
        await deletePreset(id);
        await reloadState();
        render(true);
        showToast('Preset deleted');
        break;
      case 'open-recurring-modal': {
        const existing = id ? state.recurring.find((r) => r.id === id) : null;
        openManageModal(renderRecurringModal(existing, state.categories));
        break;
      }
      case 'delete-recurring':
        await deleteRecurring(id);
        await reloadState();
        render(true);
        showToast('Recurring bill removed');
        break;
      case 'open-category-modal': {
        const existing = id ? state.categories.find((c) => c.id === id) : null;
        openManageModal(renderCategoryModal(existing));
        break;
      }
      case 'delete-category':
        await deleteCategory(id);
        await reloadState();
        render(true);
        showToast('Category deleted (expenses moved to Other)');
        break;
      case 'export-csv-cycle': {
        const ck = getCycleForDate(toLocalDateStr(), state.settings.cycleStartDay);
        const items = getExpensesInCycle(state.expenses, ck, state.settings.cycleStartDay);
        const { count } = downloadCSV(items, state.categories, state.settings.cycleStartDay, ck);
        showToast(`Exported ${count} ${count === 1 ? 'row' : 'rows'} to CSV`);
        break;
      }
      case 'export-csv-all': {
        const { count } = downloadCSV(state.expenses, state.categories, state.settings.cycleStartDay, 'all');
        showToast(`Exported ${count} ${count === 1 ? 'row' : 'rows'} to CSV`);
        break;
      }
      case 'export-backup': {
        const snapshot = await exportSnapshot();
        downloadBackupJSON(snapshot);
        showToast('Full backup saved');
        break;
      }
      case 'import-backup':
        restoreFileInput.value = '';
        restoreFileInput.click();
        break;
      case 'confirm-clear-data':
        openManageModal(renderClearConfirmModal());
        break;
      default:
        break;
    }
  });

  // Search input (keep caret position intact on re-render)
  appView.addEventListener('input', (e) => {
    if (e.target.id === 'history-search-input') {
      const value = e.target.value;
      const pos = e.target.selectionStart;
      state.historyQuery = value;
      render(true);
      const nextInput = document.getElementById('history-search-input');
      if (nextInput) {
        nextInput.focus();
        try {
          nextInput.setSelectionRange(pos, pos);
        } catch {
          // Ignore on input types that reject selectionRange
        }
      }
    }
  });

  // Payday cycle start day dropdown
  appView.addEventListener('change', async (e) => {
    if (e.target.id === 'setting-cycle-day') {
      const day = clampCycleStartDay(e.target.value);
      await saveSettings({ cycleStartDay: day });
      const newCycle = getCycleForDate(toLocalDateStr(), day);
      state.insightsCycleKey = newCycle;
      state.historyCycleKey = newCycle;
      await reloadState();
      render(true);
      showToast(`Cycle now starts on day ${day}`);
    }
  });

  // Delegated interactions inside Expense bottom sheet
  expenseDialog.addEventListener('click', async (e) => {
    const keyBtn = e.target.closest('[data-key]');
    if (keyBtn) {
      applyNumpadKey(keyBtn.getAttribute('data-key'));
      return;
    }

    const actionBtn = e.target.closest('[data-action]');
    if (!actionBtn || !expenseDraft) return;
    const action = actionBtn.getAttribute('data-action');

    if (action === 'close-expense-sheet') {
      closeExpenseSheet();
    } else if (action === 'save-expense') {
      await saveExpenseDraft();
    } else if (action === 'delete-editing-expense') {
      await handleDeleteEditingExpense();
    } else if (action === 'sheet-cat') {
      expenseDraft.categoryId = actionBtn.getAttribute('data-cat');
      const noteInput = document.getElementById('sheet-note-input');
      if (noteInput) expenseDraft.note = noteInput.value;
      expenseDialog.innerHTML = renderExpenseSheet(expenseDraft, state.categories);
    } else if (action === 'sheet-date') {
      expenseDraft.date = actionBtn.getAttribute('data-date');
      const noteInput = document.getElementById('sheet-note-input');
      if (noteInput) expenseDraft.note = noteInput.value;
      expenseDialog.innerHTML = renderExpenseSheet(expenseDraft, state.categories);
    }
  });

  expenseDialog.addEventListener('change', (e) => {
    if (e.target.id === 'sheet-date-picker' && expenseDraft && e.target.value) {
      expenseDraft.date = e.target.value;
      const noteInput = document.getElementById('sheet-note-input');
      if (noteInput) expenseDraft.note = noteInput.value;
      expenseDialog.innerHTML = renderExpenseSheet(expenseDraft, state.categories);
    }
  });

  // Delegated interactions inside Manage modals
  manageDialog.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-action');

    if (action === 'close-manage-sheet') {
      closeManageModal();
    } else if (action === 'pick-cat-color') {
      const color = btn.getAttribute('data-color');
      document.getElementById('cat-color-value').value = color;
      manageDialog.querySelectorAll('.color-swatch').forEach((s) => {
        s.classList.toggle('is-selected', s === btn);
      });
    } else if (action === 'pick-cat-icon') {
      const icon = btn.getAttribute('data-icon');
      document.getElementById('cat-icon-value').value = icon;
      manageDialog.querySelectorAll('.icon-pick-btn').forEach((s) => {
        s.classList.toggle('is-selected', s === btn);
      });
    } else if (action === 'pick-preset-icon') {
      const icon = btn.getAttribute('data-icon');
      document.getElementById('preset-icon-value').value = icon;
      manageDialog.querySelectorAll('.icon-pick-btn').forEach((s) => {
        s.classList.toggle('is-selected', s === btn);
      });
    } else if (action === 'confirm-restore-backup' && pendingRestore) {
      await restoreSnapshot(pendingRestore.data);
      pendingRestore = null;
      await reloadState();
      closeManageModal();
      render(false);
      showToast('Backup restored successfully');
    } else if (action === 'execute-clear-data') {
      await clearAllData();
      await reloadState();
      closeManageModal();
      switchTab('today');
      showToast('All data cleared');
    }
  });

  manageDialog.addEventListener('change', (e) => {
    if (e.target.classList.contains('select-native')) {
      const label = e.target.closest('.select-shell')?.querySelector('.select-shell-label');
      const selected = e.target.options[e.target.selectedIndex];
      if (label && selected) {
        label.textContent = selected.text;
      }
    }
  });

  manageDialog.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;

    if (form.id === 'preset-form') {
      const existingId = form.getAttribute('data-id');
      const name = document.getElementById('preset-name').value.trim();
      const amount = Math.round(Number(document.getElementById('preset-amount').value) || 0);
      const categoryId = document.getElementById('preset-category').value;
      const icon = document.getElementById('preset-icon-value')?.value || null;
      const note = document.getElementById('preset-note').value.trim() || name;
      if (!name || amount <= 0) return;
      const existing = state.presets.find((p) => p.id === existingId);
      await putPreset({
        id: existingId || createId('preset'),
        name,
        amount,
        categoryId,
        icon,
        note,
        order: existing?.order ?? state.presets.length
      });
      await reloadState();
      closeManageModal();
      render(true);
      showToast(existingId ? 'Charm updated' : 'Charm added');
    } else if (form.id === 'recurring-form') {
      const existingId = form.getAttribute('data-id');
      const name = document.getElementById('rec-name').value.trim();
      const amount = Math.round(Number(document.getElementById('rec-amount').value) || 0);
      const categoryId = document.getElementById('rec-category').value;
      const dueDay = clampCycleStartDay(document.getElementById('rec-due-day').value);
      const active = document.getElementById('rec-active').checked;
      if (!name || amount <= 0) return;
      await putRecurring({
        id: existingId || createId('rec'),
        name,
        amount,
        categoryId,
        dueDay,
        active
      });
      await reloadState();
      closeManageModal();
      render(true);
      showToast(existingId ? 'Bill updated' : 'Recurring bill added');
    } else if (form.id === 'category-form') {
      const existingId = form.getAttribute('data-id');
      const name = document.getElementById('cat-name').value.trim();
      const color = document.getElementById('cat-color-value').value;
      const icon = document.getElementById('cat-icon-value').value;
      if (!name) return;
      const existing = state.categories.find((c) => c.id === existingId);
      await putCategory({
        id: existingId || createId('cat'),
        name,
        color,
        icon,
        order: existing?.order ?? state.categories.length
      });
      await reloadState();
      closeManageModal();
      render(true);
      showToast(existingId ? 'Category updated' : 'Category added');
    }
  });

  // Restore JSON file picker
  restoreFileInput.addEventListener('change', async () => {
    const file = restoreFileInput.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      pendingRestore = validateBackupJSON(text);
      openManageModal(renderRestorePreviewModal(pendingRestore));
    } catch (err) {
      showToast(err.message || 'Could not read backup file');
    }
  });
}

async function initStoragePersistence() {
  try {
    if (navigator.storage?.persist) {
      const already = await navigator.storage.persisted();
      state.persisted = already || (await navigator.storage.persist());
    }
  } catch {
    state.persisted = false;
  }
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Ignore SW registration failures during unusual dev origins
    });
  }
}

async function boot() {
  hydrateStaticChrome();
  bindEvents();
  await initDB();
  await reloadState();
  await initStoragePersistence();
  render(false);
  registerServiceWorker();
}

boot().catch((err) => {
  appView.innerHTML = `
    <div class="glass-card empty-state" style="margin-top:40px">
      <strong>Unable to open local storage</strong>
      <p>${escapeHtml(err?.message || 'Please make sure your browser allows IndexedDB storage for this page.')}</p>
    </div>
  `;
});
