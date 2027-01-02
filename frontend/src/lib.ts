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

// Perkecil foto di browser supaya ringan disimpan di database
export async function shrink(file: File) {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error(`${file.name} bukan gambar yang bisa dibaca`);
  });
  for (let side = 480; side >= 120; side -= 60) {
    const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const url = canvas.toDataURL('image/jpeg', 0.85);
    if (url.length <= 90000) return url;
  }
  throw new Error(`${file.name} terlalu besar`);
}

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
