const DB_NAME = "biwrite-directory-handles";
const STORE_NAME = "handles";
const HANDLE_KEY = "markdown-export";

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.addEventListener("upgradeneeded", () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    });
    request.addEventListener("success", () => resolve(request.result));
    request.addEventListener("error", () => reject(request.error));
  });
}

async function withStore(mode, callback) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, mode);
    const store = transaction.objectStore(STORE_NAME);
    const request = callback(store);
    request.addEventListener("success", () => resolve(request.result));
    request.addEventListener("error", () => reject(request.error));
  });
}

export async function saveDirectoryHandle(handle) {
  return withStore("readwrite", (store) => store.put(handle, HANDLE_KEY));
}

export async function loadDirectoryHandle() {
  return withStore("readonly", (store) => store.get(HANDLE_KEY));
}
