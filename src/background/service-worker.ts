import { STORAGE_KEY, createInitialData } from '../data/defaults';

/**
 * Nuvmark Manifest V3 Background Service Worker.
 * Strictly manages Nuvmark's own chrome.storage.local key and never touches
 * Chrome's native bookmark database.
 */
chrome.runtime.onInstalled.addListener(async (details) => {
  try {
    if (details.reason === 'install') {
      const existing = await chrome.storage.local.get(STORAGE_KEY);
      if (!existing || !existing[STORAGE_KEY]) {
        await chrome.storage.local.set({
          [STORAGE_KEY]: createInitialData(),
        });
      }
    }
  } catch (err) {
    console.error('Nuvmark service worker init error:', err);
  }
});
