const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function parseResponse(res) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(
      res.ok
        ? 'Invalid response from server'
        : `Server error (${res.status}). Is the backend running?`
    );
  }
}

export async function analyzeContract(sourceCode) {
  let res;
  try {
    res = await fetch(`${API_BASE}/audit/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sourceCode }),
    });
  } catch {
    throw new Error('Cannot reach backend. Run: cd backend && npm run dev');
  }
  const data = await parseResponse(res);
  if (!res.ok) throw new Error(data.details || data.error || 'Analysis failed');
  return data.audit;
}

export async function getHealth() {
  try {
    const res = await fetch(`${API_BASE}/health`);
    return parseResponse(res);
  } catch {
    return { status: 'offline', label: 'Offline' };
  }
}
