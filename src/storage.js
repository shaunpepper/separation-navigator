// Storage adapter.
// Default: localStorage — works for a demo on ONE device/browser.
// For true two-device co-login, swap these two functions for a shared
// backend (Supabase table, Firebase, or any key-value API) keeping the
// same async get/set signatures. See README "Real two-party sync".

export async function sGet(key) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : null;
  } catch {
    return null;
  }
}

export async function sSet(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
    return true;
  } catch {
    return false;
  }
}
