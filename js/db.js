// Local-first IndexedDB storage layer (no cloud, zero external dependencies).

import { DEFAULT_CATEGORIES, DEFAULT_PRESETS } from './icons.js';
import { clampCycleStartDay } from './analytics.js';

const DB_NAME = 'lune-spending-db';
const DB_VERSION = 1;

const STORES = {
  expenses: 'expenses',
  categories: 'categories',
  presets: 'presets',
  recurring: 'recurring',
  recurringActions: 'recurringActions',
  meta: 'meta'
};

export const DEFAULT_SETTINGS = {
  monthlyBudget: 0,
  cycleStartDay: 1,
  lastCategoryId: 'food'
};

let dbPromise = null;

function uid(prefix = 'id') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createId(prefix) {
  return uid(prefix);
}

function reqToPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function txDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('IndexedDB transaction error'));
    tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted'));
  });
}

export function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORES.expenses)) {
        const exp = db.createObjectStore(STORES.expenses, { keyPath: 'id' });
        exp.createIndex('by_date', 'date', { unique: false });
        exp.createIndex('by_category', 'categoryId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.categories)) {
        db.createObjectStore(STORES.categories, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.presets)) {
        db.createObjectStore(STORES.presets, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.recurring)) {
        db.createObjectStore(STORES.recurring, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.recurringActions)) {
        db.createObjectStore(STORES.recurringActions, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.meta)) {
        db.createObjectStore(STORES.meta, { keyPath: 'key' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error);
    };
  });
  return dbPromise;
}

export async function initDB() {
  const db = await openDB();
  const tx = db.transaction([STORES.meta, STORES.categories, STORES.presets], 'readwrite');
  const metaStore = tx.objectStore(STORES.meta);
  const seeded = await reqToPromise(metaStore.get('seeded'));

  if (!seeded) {
    const catStore = tx.objectStore(STORES.categories);
    const presetStore = tx.objectStore(STORES.presets);
    for (const cat of DEFAULT_CATEGORIES) {
      catStore.put({ ...cat });
    }
    for (const p of DEFAULT_PRESETS) {
      presetStore.put({ ...p });
    }
    metaStore.put({ key: 'settings', value: { ...DEFAULT_SETTINGS } });
    metaStore.put({ key: 'seeded', value: true });
    await txDone(tx);
  }
  return loadAllState();
}

export async function loadAllState() {
  const db = await openDB();
  const storeNames = [
    STORES.expenses,
    STORES.categories,
    STORES.presets,
    STORES.recurring,
    STORES.recurringActions,
    STORES.meta
  ];
  const tx = db.transaction(storeNames, 'readonly');
  const [expenses, categories, presets, recurring, recurringActions, metaRows] = await Promise.all([
    reqToPromise(tx.objectStore(STORES.expenses).getAll()),
    reqToPromise(tx.objectStore(STORES.categories).getAll()),
    reqToPromise(tx.objectStore(STORES.presets).getAll()),
    reqToPromise(tx.objectStore(STORES.recurring).getAll()),
    reqToPromise(tx.objectStore(STORES.recurringActions).getAll()),
    reqToPromise(tx.objectStore(STORES.meta).getAll())
  ]);
  await txDone(tx);

  categories.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
  presets.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
  recurring.sort((a, b) => (a.dueDay ?? 1) - (b.dueDay ?? 1));

  // Ensure starter presets carry whimsical custom icons even for previously seeded DBs
  const starterIconMap = {
    'preset-kopi': 'coffee',
    'preset-makan': 'utensils',
    'preset-parkir': 'parking',
    'preset-ojek': 'broom'
  };
  for (const p of presets) {
    if (!p.icon && starterIconMap[p.id]) {
      p.icon = starterIconMap[p.id];
    }
  }

  const settingsEntry = metaRows.find((r) => r.key === 'settings');
  const settings = {
    ...DEFAULT_SETTINGS,
    ...(settingsEntry?.value || {})
  };
  settings.cycleStartDay = clampCycleStartDay(settings.cycleStartDay);

  return {
    expenses,
    categories,
    presets,
    recurring,
    recurringActions,
    settings
  };
}

export async function putExpense(expense) {
  const db = await openDB();
  const tx = db.transaction(STORES.expenses, 'readwrite');
  const clean = {
    id: expense.id || createId('exp'),
    amount: Math.round(Number(expense.amount) || 0),
    categoryId: expense.categoryId || 'other',
    note: String(expense.note || '').trim(),
    date: expense.date,
    createdAt: expense.createdAt || Date.now(),
    type: expense.type === 'fixed' ? 'fixed' : 'variable',
    recurringId: expense.recurringId || null,
    cycleKey: expense.cycleKey || null
  };
  tx.objectStore(STORES.expenses).put(clean);
  await txDone(tx);
  return clean;
}

export async function deleteExpense(expense) {
  const db = await openDB();
  const tx = db.transaction([STORES.expenses, STORES.recurringActions], 'readwrite');
  tx.objectStore(STORES.expenses).delete(expense.id);
  let removedAction = null;
  if (expense.recurringId && expense.cycleKey) {
    const actionKey = `${expense.recurringId}__${expense.cycleKey}`;
    removedAction = await reqToPromise(tx.objectStore(STORES.recurringActions).get(actionKey));
    if (removedAction) {
      tx.objectStore(STORES.recurringActions).delete(actionKey);
    }
  }
  await txDone(tx);
  return { expense, removedAction };
}

export async function restoreExpenseWithAction(expense, action) {
  const db = await openDB();
  const tx = db.transaction([STORES.expenses, STORES.recurringActions], 'readwrite');
  tx.objectStore(STORES.expenses).put(expense);
  if (action) {
    tx.objectStore(STORES.recurringActions).put(action);
  }
  await txDone(tx);
}

export async function putRecurringAction(action) {
  const db = await openDB();
  const tx = db.transaction(STORES.recurringActions, 'readwrite');
  tx.objectStore(STORES.recurringActions).put(action);
  await txDone(tx);
  return action;
}

export async function deleteRecurringAction(actionId) {
  const db = await openDB();
  const tx = db.transaction(STORES.recurringActions, 'readwrite');
  tx.objectStore(STORES.recurringActions).delete(actionId);
  await txDone(tx);
}

export async function logRecurringBill(bill, cycleKey, dateStr) {
  const expense = {
    id: createId('exp'),
    amount: Math.round(Number(bill.amount) || 0),
    categoryId: bill.categoryId || 'bills',
    note: bill.name,
    date: dateStr,
    createdAt: Date.now(),
    type: 'fixed',
    recurringId: bill.id,
    cycleKey
  };
  const action = {
    id: `${bill.id}__${cycleKey}`,
    recurringId: bill.id,
    cycleKey,
    status: 'logged',
    expenseId: expense.id,
    timestamp: Date.now()
  };

  const db = await openDB();
  const tx = db.transaction([STORES.expenses, STORES.recurringActions], 'readwrite');
  tx.objectStore(STORES.expenses).put(expense);
  tx.objectStore(STORES.recurringActions).put(action);
  await txDone(tx);
  return { expense, action };
}

export async function saveSettings(partial) {
  const db = await openDB();
  const tx = db.transaction(STORES.meta, 'readwrite');
  const store = tx.objectStore(STORES.meta);
  const current = (await reqToPromise(store.get('settings')))?.value || { ...DEFAULT_SETTINGS };
  const merged = { ...DEFAULT_SETTINGS, ...current, ...partial };
  merged.monthlyBudget = Math.max(0, Math.round(Number(merged.monthlyBudget) || 0));
  merged.cycleStartDay = clampCycleStartDay(merged.cycleStartDay);
  store.put({ key: 'settings', value: merged });
  await txDone(tx);
  return merged;
}

export async function putPreset(preset) {
  const db = await openDB();
  const tx = db.transaction(STORES.presets, 'readwrite');
  const clean = {
    id: preset.id || createId('preset'),
    name: String(preset.name || '').trim(),
    amount: Math.round(Number(preset.amount) || 0),
    categoryId: preset.categoryId || 'other',
    icon: preset.icon || null,
    note: String(preset.note ?? preset.name ?? '').trim(),
    order: Number.isFinite(preset.order) ? preset.order : Date.now()
  };
  tx.objectStore(STORES.presets).put(clean);
  await txDone(tx);
  return clean;
}

export async function deletePreset(id) {
  const db = await openDB();
  const tx = db.transaction(STORES.presets, 'readwrite');
  tx.objectStore(STORES.presets).delete(id);
  await txDone(tx);
}

export async function putRecurring(bill) {
  const db = await openDB();
  const tx = db.transaction(STORES.recurring, 'readwrite');
  const clean = {
    id: bill.id || createId('rec'),
    name: String(bill.name || '').trim(),
    amount: Math.round(Number(bill.amount) || 0),
    categoryId: bill.categoryId || 'bills',
    dueDay: clampCycleStartDay(bill.dueDay),
    active: bill.active !== false
  };
  tx.objectStore(STORES.recurring).put(clean);
  await txDone(tx);
  return clean;
}

export async function deleteRecurring(id) {
  const db = await openDB();
  const tx = db.transaction([STORES.recurring, STORES.recurringActions], 'readwrite');
  tx.objectStore(STORES.recurring).delete(id);
  const actions = await reqToPromise(tx.objectStore(STORES.recurringActions).getAll());
  for (const a of actions) {
    if (a.recurringId === id) {
      tx.objectStore(STORES.recurringActions).delete(a.id);
    }
  }
  await txDone(tx);
}

export async function putCategory(category) {
  const db = await openDB();
  const tx = db.transaction(STORES.categories, 'readwrite');
  const clean = {
    id: category.id || createId('cat'),
    name: String(category.name || '').trim(),
    icon: category.icon || 'moon',
    color: category.color || '#9B8CFF',
    order: Number.isFinite(category.order) ? category.order : Date.now()
  };
  tx.objectStore(STORES.categories).put(clean);
  await txDone(tx);
  return clean;
}

export async function deleteCategory(id) {
  if (id === 'other') {
    throw new Error('The default Other category cannot be deleted.');
  }
  const db = await openDB();
  const tx = db.transaction(
    [STORES.categories, STORES.expenses, STORES.presets, STORES.recurring],
    'readwrite'
  );
  const [expenses, presets, recurring] = await Promise.all([
    reqToPromise(tx.objectStore(STORES.expenses).getAll()),
    reqToPromise(tx.objectStore(STORES.presets).getAll()),
    reqToPromise(tx.objectStore(STORES.recurring).getAll())
  ]);

  const expStore = tx.objectStore(STORES.expenses);
  for (const e of expenses) {
    if (e.categoryId === id) {
      expStore.put({ ...e, categoryId: 'other' });
    }
  }
  const presetStore = tx.objectStore(STORES.presets);
  for (const p of presets) {
    if (p.categoryId === id) {
      presetStore.put({ ...p, categoryId: 'other' });
    }
  }
  const recStore = tx.objectStore(STORES.recurring);
  for (const r of recurring) {
    if (r.categoryId === id) {
      recStore.put({ ...r, categoryId: 'other' });
    }
  }
  tx.objectStore(STORES.categories).delete(id);
  await txDone(tx);
}

export async function exportSnapshot() {
  const state = await loadAllState();
  return {
    app: 'lune',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: {
      expenses: state.expenses,
      categories: state.categories,
      presets: state.presets,
      recurring: state.recurring,
      recurringActions: state.recurringActions,
      settings: state.settings
    }
  };
}

export async function restoreSnapshot(data) {
  const db = await openDB();
  const storeNames = [
    STORES.expenses,
    STORES.categories,
    STORES.presets,
    STORES.recurring,
    STORES.recurringActions,
    STORES.meta
  ];
  const tx = db.transaction(storeNames, 'readwrite');
  for (const name of storeNames) {
    tx.objectStore(name).clear();
  }

  const categories = Array.isArray(data.categories) && data.categories.length > 0
    ? data.categories
    : DEFAULT_CATEGORIES;
  const hasOther = categories.some((c) => c.id === 'other');
  const catStore = tx.objectStore(STORES.categories);
  for (const c of categories) {
    if (c && c.id && c.name) catStore.put(c);
  }
  if (!hasOther) {
    catStore.put({ id: 'other', name: 'Other', icon: 'moon', color: '#9CA6C9', order: 99 });
  }

  const expStore = tx.objectStore(STORES.expenses);
  for (const e of data.expenses || []) {
    if (e && e.id && e.date) {
      expStore.put({
        id: String(e.id),
        amount: Math.round(Number(e.amount) || 0),
        categoryId: e.categoryId || 'other',
        note: String(e.note || ''),
        date: String(e.date),
        createdAt: Number(e.createdAt) || Date.now(),
        type: e.type === 'fixed' ? 'fixed' : 'variable',
        recurringId: e.recurringId || null,
        cycleKey: e.cycleKey || null
      });
    }
  }

  const presetStore = tx.objectStore(STORES.presets);
  for (const p of data.presets || []) {
    if (p && p.id && p.name) presetStore.put(p);
  }

  const recStore = tx.objectStore(STORES.recurring);
  for (const r of data.recurring || []) {
    if (r && r.id && r.name) recStore.put(r);
  }

  const actionStore = tx.objectStore(STORES.recurringActions);
  for (const a of data.recurringActions || []) {
    if (a && a.id) actionStore.put(a);
  }

  const settings = {
    ...DEFAULT_SETTINGS,
    ...(data.settings || {})
  };
  settings.monthlyBudget = Math.max(0, Math.round(Number(settings.monthlyBudget) || 0));
  settings.cycleStartDay = clampCycleStartDay(settings.cycleStartDay);

  const metaStore = tx.objectStore(STORES.meta);
  metaStore.put({ key: 'settings', value: settings });
  metaStore.put({ key: 'seeded', value: true });

  await txDone(tx);
  return loadAllState();
}

export async function clearAllData() {
  const db = await openDB();
  const storeNames = [
    STORES.expenses,
    STORES.categories,
    STORES.presets,
    STORES.recurring,
    STORES.recurringActions,
    STORES.meta
  ];
  const tx = db.transaction(storeNames, 'readwrite');
  for (const name of storeNames) {
    tx.objectStore(name).clear();
  }
  const catStore = tx.objectStore(STORES.categories);
  for (const cat of DEFAULT_CATEGORIES) {
    catStore.put({ ...cat });
  }
  const presetStore = tx.objectStore(STORES.presets);
  for (const p of DEFAULT_PRESETS) {
    presetStore.put({ ...p });
  }
  const metaStore = tx.objectStore(STORES.meta);
  metaStore.put({ key: 'settings', value: { ...DEFAULT_SETTINGS } });
  metaStore.put({ key: 'seeded', value: true });
  await txDone(tx);
  return loadAllState();
}
