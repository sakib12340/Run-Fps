// Local-only "My PC" profile. Every storage access is guarded so the site
// keeps working when localStorage is blocked or full.
const KEY = 'runfps-my-pc';

export function loadProfile() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const value = JSON.parse(raw);
    if (!value || typeof value !== 'object') return null;
    const profile = {
      gpu: typeof value.gpu === 'string' ? value.gpu : null,
      cpu: typeof value.cpu === 'string' ? value.cpu : null,
      ramGb: Number.isFinite(value.ramGb) ? value.ramGb : null,
      resolution: typeof value.resolution === 'string' ? value.resolution : null
    };
    return profile.gpu || profile.cpu ? profile : null;
  } catch {
    return null;
  }
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
}

export function clearProfile() {
  try {
    localStorage.removeItem(KEY);
    return true;
  } catch {
    return false;
  }
}

export function exportProfile(profile) {
  return JSON.stringify({ app: 'runfps-my-pc', version: 1, ...profile }, null, 2);
}

export function importProfile(text) {
  try {
    const value = JSON.parse(text);
    if (!value || typeof value !== 'object') return null;
    const profile = {
      gpu: typeof value.gpu === 'string' ? value.gpu : null,
      cpu: typeof value.cpu === 'string' ? value.cpu : null,
      ramGb: Number.isFinite(value.ramGb) ? value.ramGb : null,
      resolution: typeof value.resolution === 'string' ? value.resolution : null
    };
    return profile.gpu || profile.cpu ? profile : null;
  } catch {
    return null;
  }
}
