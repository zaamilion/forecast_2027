const prefix = 'forecast-2027:v1:';

export function hasOpened(id: string): boolean {
  try { return localStorage.getItem(prefix + id) === 'opened'; }
  catch { return false; }
}

export function saveOpened(id: string): void {
  try { localStorage.setItem(prefix + id, 'opened'); }
  catch { /* The experience also works when browser storage is unavailable. */ }
}
