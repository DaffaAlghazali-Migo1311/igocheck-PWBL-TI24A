export const rupiah = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);

export const storage = (gb: number) =>
  gb >= 1024 ? `${gb / 1024} TB` : `${gb} GB`;

export const slug = (name: string) =>
  name
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/_$/, '');

// Urutan rilis: XR/XS, 11, SE 2020, 12, SE 2022, 13, ...
export const order = (name: string) => {
  if (name.includes('SE (2020)')) return 11.5;
  if (name.includes('SE (2022)')) return 12.5;
  if (name.includes('Air')) return 17.2;
  if (name.includes('Duo')) return 18.5;
  return Number(/\d+/.exec(name)?.[0] ?? 10);
};

export type History = {
  date: string;
  unit: string;
  defects: string[];
  price: number;
};

const key = (email: string) => `igocheck-history-${email}`;

export function loadHistory(email: string): History[] {
  try {
    return JSON.parse(localStorage.getItem(key(email)) ?? '[]');
  } catch {
    return [];
  }
}

export const saveHistory = (email: string, rows: History[]) =>
  localStorage.setItem(key(email), JSON.stringify(rows.slice(0, 50)));
