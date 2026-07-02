const CACHE_KEY = "biwrite_translation_memory_v1";

function makeStorage() {
  return {
    async load() {
      if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
        const result = await chrome.storage.local.get([CACHE_KEY]);
        return result[CACHE_KEY] || {};
      }

      return JSON.parse(localStorage.getItem(CACHE_KEY) || "{}");
    },
    async save(cache) {
      if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
        await chrome.storage.local.set({ [CACHE_KEY]: cache });
        return;
      }

      localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
    }
  };
}

function keyFromArgs({ hash, sourceLanguage, targetLanguage, model, policyVersion, glossaryVersion }) {
  return [hash, sourceLanguage, targetLanguage, policyVersion, glossaryVersion, model].join("|");
}

export async function getCachedTranslation(args) {
  const storage = makeStorage();
  const cache = await storage.load();
  return cache[keyFromArgs(args)] || null;
}

export async function setCachedTranslation(args, outputMarkdown) {
  const storage = makeStorage();
  const cache = await storage.load();
  cache[keyFromArgs(args)] = outputMarkdown;
  await storage.save(cache);
}
