const STORAGE_KEY = 'chainguard-audits';
const MAX_HISTORY = 20;

export function loadAudits() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveAudit(audit) {
  const entry = {
    id: crypto.randomUUID(),
    ...audit,
    createdAt: audit.createdAt || new Date().toISOString(),
  };
  const history = [entry, ...loadAudits()].slice(0, MAX_HISTORY);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  return entry;
}

export function clearHistory() {
  localStorage.removeItem(STORAGE_KEY);
}
