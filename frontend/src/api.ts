export type Model = {
  id: number;
  name: string;
  series: string;
  image: string | null;
};
export type Price = {
  id: number;
  storageGb: number;
  variant: string;
  price: number;
};
export type Defect = {
  id: number;
  code: string;
  label: string;
  deduction: number;
  description: string | null;
};
export type Estimate = {
  basePrice: number;
  totalDeduction: number;
  estimatedPrice: number;
};
export type User = { name: string; email: string; role: 'admin' | 'user' };
export type Session = { token: string; user: User };

async function request<T>(
  path: string,
  method = 'GET',
  body?: unknown,
): Promise<T> {
  const token = loadSession()?.token;
  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message = (data as { message?: string | string[] } | null)?.message;
    throw new Error(
      Array.isArray(message)
        ? message.join(', ')
        : (message ?? 'Server tidak bisa dihubungi. Cek backend.'),
    );
  }
  return data as T;
}

export function loadSession(): Session | null {
  try {
    return JSON.parse(localStorage.getItem('igocheck-session') ?? 'null');
  } catch {
    return null;
  }
}

export function saveSession(session: Session | null) {
  if (session) {
    localStorage.setItem('igocheck-session', JSON.stringify(session));
  } else {
    localStorage.removeItem('igocheck-session');
  }
}

export const login = (email: string, password: string) =>
  request<Session>('/auth/login', 'POST', { email, password });
export const register = (name: string, email: string, password: string) =>
  request<Session>('/auth/register', 'POST', { name, email, password });
export const getModels = () => request<Model[]>('/iphones');
export const getDefects = () => request<Defect[]>('/defects');
export const getPrices = async (modelId: number) =>
  (await request<{ prices: Price[] }>(`/iphones/${modelId}`)).prices.sort(
    (a, b) => a.storageGb - b.storageGb || a.variant.localeCompare(b.variant),
  );
export const getEstimate = (priceId: number, defectIds: number[]) =>
  request<Estimate>('/defects/estimate', 'POST', { priceId, defectIds });
export const addModel = (name: string, series: string) =>
  request('/iphones/models', 'POST', { name, series });
export const setModelImage = (id: number, image: string | null) =>
  request(`/iphones/models/${id}`, 'PATCH', { image });
export const addPrice = (
  modelId: number,
  storageGb: number,
  variant: string,
  price: number,
) => request('/iphones/prices', 'POST', { modelId, storageGb, variant, price });
export const editPrice = (id: number, price: number) =>
  request(`/iphones/prices/${id}`, 'PATCH', { price });
export const removePrice = (id: number) =>
  request(`/iphones/prices/${id}`, 'DELETE');

export type Account = {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'user';
  createdAt: string;
};
export const getAccounts = () => request<Account[]>('/users');
export const addAccount = (data: {
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'user';
}) => request('/users', 'POST', data);
export const editAccount = (
  account: Account,
  data: { name: string; email: string; password?: string },
) => request(`/users/${account.role}/${account.id}`, 'PATCH', data);
export const removeAccount = (account: Account) =>
  request(`/users/${account.role}/${account.id}`, 'DELETE');
