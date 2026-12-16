const CACHE_KEY = "dasM360OrgSettings";

export function getCachedOrgSettings() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setCachedOrgSettings(settings) {
  try {
    if (settings) {
      localStorage.setItem(CACHE_KEY, JSON.stringify(settings));
    }
  } catch {
  }
}

export function clearCachedOrgSettings() {
  try {
    localStorage.removeItem(CACHE_KEY);
    localStorage.removeItem("activeWorkspaceSite");
    localStorage.removeItem("activeImsStandards");
  } catch {
  }
}
