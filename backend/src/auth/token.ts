import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export type Session = {
  sub: number;
  role: 'admin' | 'user';
  name: string;
  exp: number;
};

const fallback = randomBytes(32).toString('hex');
const sign = (body: string) =>
  createHmac('sha256', process.env['AUTH_SECRET'] || fallback)
    .update(body)
    .digest('base64url');

export function createToken(data: Omit<Session, 'exp'>): string {
  const exp = Date.now() + 1000 * 60 * 60 * 12;
  const body = Buffer.from(JSON.stringify({ ...data, exp })).toString(
    'base64url',
  );
  return `${body}.${sign(body)}`;
}

export function readToken(header: string | undefined): Session | null {
  const [body, signature] = (header ?? '').replace(/^Bearer /, '').split('.');
  if (!body || !signature) return null;
  const a = Buffer.from(signature);
  const b = Buffer.from(sign(body));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  const session = JSON.parse(
    Buffer.from(body, 'base64url').toString(),
  ) as Session;
  return session.exp > Date.now() ? session : null;
}
