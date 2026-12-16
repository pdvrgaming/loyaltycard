// =========================================================================
// PDVR Gaming — IndexedDB Offline Store (Directory Cache + Sync Queue)
// =========================================================================

const DB_NAME = 'pdvr_offline_db_v1';
const DB_VERSION = 1;

let dbPromise = null;

function openOfflineDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      return reject(new Error('IndexedDB unavailable'));
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('directory')) {
        db.createObjectStore('directory', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('queue')) {
        db.createObjectStore('queue', { keyPath: 'queueId' });
      }
      if (!db.objectStoreNames.contains('meta')) {
        db.createObjectStore('meta', { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Could not open offline DB'));
  });
  return dbPromise;
}

async function withStore(storeName, mode, fn) {
  const db = await openOfflineDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    const result = fn(store);
    tx.oncomplete = () => resolve(result?._value !== undefined ? result._value : result?.result);
    tx.onerror = () => reject(tx.error || new Error('IndexedDB transaction failed'));
  });
}

export async function setOfflineMeta(key, value) {
  try {
    await withStore('meta', 'readwrite', (store) => store.put({ key, value, updatedAt: Date.now() }));
  } catch { }
}

export async function getOfflineMeta(key) {
  try {
    const db = await openOfflineDB();
    return await new Promise((resolve) => {
      const tx = db.transaction('meta', 'readonly');
      const req = tx.objectStore('meta').get(key);
      req.onsuccess = () => resolve(req.result ? req.result.value : null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function saveCustomersToOfflineDirectory(customers, replaceAll = false) {
  if (!Array.isArray(customers)) return 0;
  try {
    const db = await openOfflineDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('directory', 'readwrite');
      const store = tx.objectStore('directory');
      if (replaceAll) store.clear();
      customers.forEach((c) => {
        if (c && c.id) store.put(c);
      });
      tx.oncomplete = () => resolve(customers.length);
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    return 0;
  }
}

export async function getAllOfflineDirectory() {
  try {
    const db = await openOfflineDB();
    return await new Promise((resolve) => {
      const tx = db.transaction('directory', 'readonly');
      const req = tx.objectStore('directory').getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function deleteOfflineDirectoryCustomer(memberId) {
  if (!memberId) return;
  try {
    await withStore('directory', 'readwrite', (store) => store.delete(memberId));
  } catch { }
}

export async function findOfflineCustomersByIdOrMobile(rawQuery) {
  const clean = String(rawQuery || '').trim().toUpperCase().replace('VRPASS:', '');
  if (!clean || clean === 'PDVR-') return [];
  const digits = clean.replace(/\D/g, '');
  const normalizedId = /^\d{4,6}$/.test(clean) ? `PDVR-${clean}` : clean;

  const list = await getAllOfflineDirectory();
  const idMatches = list.filter((c) => String(c.id || '').toUpperCase() === normalizedId);
  if (idMatches.length > 0) return idMatches;

  if (digits.length >= 10) {
    return list.filter((c) => String(c.mobile || '').replace(/\D/g, '') === digits);
  }
  return [];
}

export async function findOfflineCustomerByIdOrMobile(rawQuery) {
  const matches = await findOfflineCustomersByIdOrMobile(rawQuery);
  return matches[0] || null;
}

export async function getOfflineQueue() {
  try {
    const db = await openOfflineDB();
    return await new Promise((resolve) => {
      const tx = db.transaction('queue', 'readonly');
      const req = tx.objectStore('queue').getAll();
      req.onsuccess = () => {
        const rows = Array.isArray(req.result) ? req.result : [];
        rows.sort((a, b) => Number(a.createdAtMs || 0) - Number(b.createdAtMs || 0));
        resolve(rows);
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function addOfflineQueueItem(item) {
  const db = await openOfflineDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('queue', 'readwrite');
    tx.objectStore('queue').put(item);
    tx.oncomplete = () => resolve(item);
    tx.onerror = () => reject(tx.error || new Error('Could not save offline action'));
  });
}

export async function removeOfflineQueueItem(queueId) {
  try {
    await withStore('queue', 'readwrite', (store) => store.delete(queueId));
  } catch { }
}

export async function clearOfflineQueue() {
  try {
    await withStore('queue', 'readwrite', (store) => store.clear());
  } catch { }
}
