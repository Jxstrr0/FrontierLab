// Where the save slots' game data lives (SCREENS §26). IndexedDB, whose quota
// is a share of the device's free space, instead of localStorage, whose ~5 MB
// is shared by every page on the site and fills after two big games. The slot
// cards stay in localStorage (storage.ts) so menus can read them at once.
// localStorage holds the data only where IndexedDB is missing or won't open.
// Saves written by older versions to localStorage move across on first use,
// and are still read from there until they do. Every slot operation runs in
// order through one queue, so a slow write never lands after a newer one.
// Only src/sim/save may touch browser storage (CLAUDE.md).

const PREFIX = 'frontierlab.';
/** The localStorage key of a slot's data (older versions, and the fallback). */
export const dataKey = (slot: string) => `${PREFIX}save.${slot}`;

const DB_NAME = 'frontierlab';
const DB_STORE = 'saves';
const DB_VERSION = 1;

/** A slot's compressed game, keyed by slot id. */
export interface SlotDataStore {
  kind: 'indexeddb' | 'localStorage';
  get(slot: string): Promise<string | null>;
  /** Rejects when the data can't be stored (usually: storage full). */
  put(slot: string, data: string): Promise<void>;
  remove(slot: string): Promise<void>;
}

export function localStore(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function fromLocalStorage(ls: Storage): SlotDataStore {
  return {
    kind: 'localStorage',
    get: async (slot) => ls.getItem(dataKey(slot)),
    put: async (slot, data) => ls.setItem(dataKey(slot), data),
    remove: async (slot) => ls.removeItem(dataKey(slot)),
  };
}

function request<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

/** Runs one request in its own transaction and waits until it is committed. */
function inTransaction<T>(
  db: IDBDatabase,
  mode: IDBTransactionMode,
  run: (s: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE, mode);
    const r = run(tx.objectStore(DB_STORE));
    tx.oncomplete = () => resolve(r.result);
    tx.onerror = () => reject(tx.error ?? r.error);
    tx.onabort = () => reject(tx.error ?? r.error);
  });
}

function openDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    let r: IDBOpenDBRequest;
    try {
      if (typeof indexedDB === 'undefined') return resolve(null);
      r = indexedDB.open(DB_NAME, DB_VERSION);
    } catch {
      return resolve(null);
    }
    r.onupgradeneeded = () => r.result.createObjectStore(DB_STORE);
    request(r).then(resolve, () => resolve(null));
  });
}

let askedToKeep = false;

/**
 * Asks the browser not to clear the saves when space runs low (best effort).
 * If the phone runs low on space the browser may clear the game's storage all
 * at once. Asked at most once per page load,
 * and only once there is progress worth keeping (the first save written, or a
 * backup or restore), because Firefox shows a prompt for it. Skipped when the
 * storage is already kept. Never throws.
 */
export function keepSaves(): void {
  if (askedToKeep) return;
  askedToKeep = true;
  try {
    const storage = navigator.storage;
    if (!storage?.persist || !storage.persisted) return;
    void storage
      .persisted()
      .then((kept) => (kept ? true : storage.persist()))
      .catch(() => undefined);
  } catch {
    // Not supported here; the saves are kept on a best-effort basis.
  }
}

/**
 * Whether the browser has promised to keep this site's storage: true or false,
 * or null when this browser can't say (the Saves screen then hides the line).
 */
export async function savesKept(): Promise<boolean | null> {
  try {
    const storage = navigator.storage;
    if (!storage?.persist || !storage.persisted) return null;
    return await storage.persisted();
  } catch {
    return null;
  }
}

function fromIndexedDb(first: IDBDatabase): SlotDataStore {
  let db = first;
  /**
   * One request, tried once more on a fresh connection if it fails. Browsers can
   * drop the connection by themselves, and every later save would fail until a
   * reload. Full storage stays full, so that is not tried again.
   */
  const run = async <T>(
    mode: IDBTransactionMode,
    ask: (s: IDBObjectStore) => IDBRequest<T>,
  ): Promise<T> => {
    try {
      return await inTransaction(db, mode, ask);
    } catch (e) {
      if ((e as Error | null)?.name === 'QuotaExceededError') throw e;
      const again = await openDb();
      if (!again) throw e;
      db.close();
      db = again;
      return inTransaction(db, mode, ask);
    }
  };
  const legacy = (slot: string) => localStore()?.getItem(dataKey(slot)) ?? null;
  return {
    kind: 'indexeddb',
    async get(slot) {
      const v = await run('readonly', (s) => s.get(slot) as IDBRequest<unknown>);
      return typeof v === 'string' ? v : legacy(slot);
    },
    async put(slot, data) {
      await run('readwrite', (s) => s.put(data, slot));
      // The copy in IndexedDB is committed; free the old localStorage space.
      localStore()?.removeItem(dataKey(slot));
      keepSaves();
    },
    async remove(slot) {
      await run('readwrite', (s) => s.delete(slot));
      localStore()?.removeItem(dataKey(slot));
    },
  };
}

/** Moves saves older versions kept in localStorage into IndexedDB. */
async function moveLegacySaves(store: SlotDataStore, slots: readonly string[]): Promise<void> {
  for (const slot of slots) {
    const old = localStore()?.getItem(dataKey(slot));
    if (!old) continue;
    try {
      await store.put(slot, old);
    } catch {
      // Left in localStorage, where get() still finds it.
    }
  }
}

let opening: Promise<SlotDataStore | null> | null = null;
let queue: Promise<unknown> = Promise.resolve();

/** The slot data store, opened (and older saves moved into it) on first use. */
function slotStore(slots: readonly string[]): Promise<SlotDataStore | null> {
  opening ??= openDb().then(async (db) => {
    if (db) {
      const store = fromIndexedDb(db);
      await moveLegacySaves(store, slots);
      return store;
    }
    const ls = localStore();
    return ls ? fromLocalStorage(ls) : null;
  });
  return opening;
}

/**
 * Runs `task` with the store after every slot operation queued before it.
 * `store` is null when this browser can't save at all.
 */
export function withSlotStore<T>(
  slots: readonly string[],
  task: (store: SlotDataStore | null) => Promise<T>,
): Promise<T> {
  const run = queue.then(() => slotStore(slots)).then(task);
  queue = run.catch(() => undefined);
  return run;
}

/** Forgets the opened store, so tests can start each case from scratch. */
export function resetSlotStore(): void {
  opening = null;
  queue = Promise.resolve();
}
