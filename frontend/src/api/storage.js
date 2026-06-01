const STORAGE_KEY = 'hisnik_ponudbe';

export function getPonudbe() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function savePonudba(ponudba) {
  const existing = getPonudbe();
  const index = existing.findIndex(p => p.id === ponudba.id);
  if (index >= 0) {
    existing[index] = ponudba;
  } else {
    existing.unshift(ponudba);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
}

export function deletePonudba(id) {
  const existing = getPonudbe().filter(p => p.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
}

export function getNextStevilka() {
  const year = new Date().getFullYear();
  const existing = getPonudbe();
  const thisYear = existing.filter(p => p.stevilka?.startsWith(`P-${year}-`));
  const maxNum = thisYear.reduce((max, p) => {
    const num = parseInt(p.stevilka.split('-')[2]) || 0;
    return Math.max(max, num);
  }, 0);
  return `P-${year}-${String(maxNum + 1).padStart(3, '0')}`;
}
