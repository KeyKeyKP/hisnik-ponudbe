const API_BASE = import.meta.env.VITE_API_URL || '';

export async function extractPostavke(payload) {
  const res = await fetch(`${API_BASE}/api/extract`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || `Napaka ${res.status}`);
  }

  return res.json();
}

export async function generateDocx(ponudba) {
  const res = await fetch(`${API_BASE}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ponudba),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || `Napaka ${res.status}`);
  }

  return res.blob();
}
