import { DEFAULT_SETTINGS } from "../app/config.js";

const SETTINGS_KEY = "biwrite_settings_v1";

function hasChromeStorage() {
  return typeof chrome !== "undefined" && chrome.storage && chrome.storage.local;
}

export async function loadSettings() {
  if (hasChromeStorage()) {
    const result = await chrome.storage.local.get([SETTINGS_KEY]);
    return { ...structuredClone(DEFAULT_SETTINGS), ...(result[SETTINGS_KEY] || {}) };
  }

  const raw = localStorage.getItem(SETTINGS_KEY);
  return { ...structuredClone(DEFAULT_SETTINGS), ...(raw ? JSON.parse(raw) : {}) };
}

export async function saveSettings(settings) {
  if (hasChromeStorage()) {
    await chrome.storage.local.set({ [SETTINGS_KEY]: settings });
    return;
  }

  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
