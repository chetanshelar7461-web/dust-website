import crypto from 'crypto';
import { cookies } from 'next/headers';

const COOKIE = 'dust_admin';
const MAX_AGE = 7 * 24 * 60 * 60; // 7 days

function b64url(input) {
  return Buffer.from(input).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}
function b64urlDecode(input) {
  input = input.replace(/-/g, '+').replace(/_/g, '/');
  while (input.length % 4) input += '=';
  return Buffer.from(input, 'base64').toString();
}

export function signToken(payload) {
  const secret = process.env.ADMIN_SECRET || 'dev';
  const body = { ...payload, exp: Math.floor(Date.now() / 1000) + MAX_AGE };
  const p = b64url(JSON.stringify(body));
  const sig = b64url(crypto.createHmac('sha256', secret).update(p).digest());
  return `${p}.${sig}`;
}

export function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const [p, sig] = token.split('.');
  if (!p || !sig) return null;
  const secret = process.env.ADMIN_SECRET || 'dev';
  const expected = b64url(crypto.createHmac('sha256', secret).update(p).digest());
  if (expected !== sig) return null;
  try {
    const body = JSON.parse(b64urlDecode(p));
    if (body.exp && body.exp < Math.floor(Date.now() / 1000)) return null;
    return body;
  } catch { return null; }
}

/** Reads session from cookies on the server. */
export async function getSession() {
  const jar = await cookies();
  const t = jar.get(COOKIE)?.value;
  return verifyToken(t);
}

/** Reads session from a Request (for API handlers). */
export function getSessionFromRequest(request) {
  const cookie = request.headers.get('cookie') || '';
  const m = cookie.match(new RegExp(`(?:^|; )${COOKIE}=([^;]+)`));
  if (!m) return null;
  return verifyToken(decodeURIComponent(m[1]));
}

export function sessionCookie(token) {
  const isProd = process.env.NODE_ENV === 'production';
  return `${COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; SameSite=Lax${isProd ? '; Secure' : ''}`;
}

export function clearCookie() {
  const isProd = process.env.NODE_ENV === 'production';
  return `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${isProd ? '; Secure' : ''}`;
}

export const ADMIN_COOKIE = COOKIE;
