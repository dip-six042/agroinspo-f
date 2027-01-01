// Thin client for the Agro Inspo API. A cookie carries the session; every body is JSON, except uploads.
import { useCallback, useEffect, useState } from 'react';

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

async function send<T>(method: string, path: string, body?: BodyInit, headers: Record<string, string> = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, { method, credentials: 'same-origin', headers, body });
  } catch {
    throw new ApiError(0, 'offline', 'Can’t reach Agro Inspo. Check your connection and try again.');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data?.error?.code || 'error', data?.error?.message || 'Something went wrong. Please try again.');
  return data as T;
}
const json = <T,>(method: string, path: string, body?: unknown) =>
  send<T>(method, path, body === undefined ? undefined : JSON.stringify(body), body === undefined ? {} : { 'Content-Type': 'application/json' });

export const api = {
  get: <T,>(path: string) => json<T>('GET', path),
  post: <T,>(path: string, body: unknown = {}) => json<T>('POST', path, body),
  patch: <T,>(path: string, body: unknown) => json<T>('PATCH', path, body),
  put: <T,>(path: string, body: unknown) => json<T>('PUT', path, body),
  del: <T,>(path: string) => json<T>('DELETE', path),
  upload: <T,>(path: string, file: File) => send<T>('POST', path, file, { 'Content-Type': file.type, 'X-Filename': encodeURIComponent(file.name) })
};

/** Pages already opened show their last content at once while a fresh copy loads. */
const cache = new Map<string, unknown>();
/** Fetched a moment ago for the page being opened, so that page need not ask again. */
const fresh = new Set<string>();
/** Still on its way. A page that opens in the meantime waits for this one instead of asking twice. */
const coming = new Map<string, Promise<unknown>>();
export const forgetPages = () => { cache.clear(); fresh.clear(); coming.clear(); };
export async function preload(path: string) {
  if (cache.has(path)) return;
  const asked = coming.get(path) ?? api.get(path);
  coming.set(path, asked);
  const mine = () => coming.get(path) === asked && coming.delete(path); // not if someone has logged in or out since
  await asked.then((data) => { if (mine()) { cache.set(path, data); fresh.add(path); } }, mine); // the page itself explains what went wrong
}

export function useData<T>(path: string | null) {
  const [state, set] = useState<{ path: string | null; data?: T; error?: ApiError }>({ path, data: path ? (cache.get(path) as T) : undefined });
  const load = useCallback(async () => {
    if (!path) return;
    try {
      const early = coming.get(path) as Promise<T> | undefined;
      coming.delete(path);
      const data = await (early ?? api.get<T>(path));
      cache.set(path, data);
      set((s) => (s.path === path ? { path, data } : s));
    } catch (error) {
      set((s) => (s.path === path ? { path, data: s.data, error: error as ApiError } : s));
    }
  }, [path]);
  useEffect(() => {
    set({ path, data: path ? (cache.get(path) as T) : undefined });
    if (!path || !fresh.delete(path)) load();
  }, [load, path]);
  // Never show the previous address's content under a new address.
  const current = state.path === path ? state : { data: path ? (cache.get(path) as T) : undefined, error: undefined };
  return { data: current.data, error: current.error, reload: load, setData: (data: T) => { if (path) cache.set(path, data); set({ path, data }); } };
}

/* ---------- shapes ---------- */
export interface Me { id: string; email: string; name: string; role: string; phone: string; emailVerified: boolean; status: string }
export interface Person { id: string; kind: 'facilitator' | 'team'; name: string; specialty: string; bio: string; location: string; photoUrl: string; checked: boolean; visible?: boolean; position?: number; photoId?: string | null; accountEmail?: string }
export interface Webinar {
  id: string; title: string; description: string; outline: string[]; startsAt: string; endsAt: string; durationMin: number; priceNgn: number; capacity: number | null; seatsLeft: number | null;
  imageUrl: string; recording: boolean; state: 'upcoming' | 'live' | 'ended' | 'cancelled'; facilitator: { id: string; name: string; specialty: string; bio: string; photoUrl: string; visible: boolean } | null;
  myTicket: boolean; joinOpensAt: string; replayReady: boolean; replayPriceNgn: number | null;
  // admins only
  published?: boolean; joinUrl?: string; imageId?: string | null; facilitatorId?: string | null; replayUrl?: string; sold?: number; facilitatorFeeNgn?: number; facilitatorPaid?: boolean; otherCostsNgn?: number;
}
export interface Article { id: string; slug: string; title: string; topic: string; summary: string; byline: string; imageUrl: string; status: 'draft' | 'published'; publishedAt: string | null; updatedAt: string; minutes: number; body?: string; imageId?: string | null }
export interface Book { id: string; title: string; subtitle: string; description: string; pages: number | null; priceNgn: number; status: string; chapters: string[]; hasCover: boolean; hasSample: boolean; owned: boolean }
export interface ShopBook { id: string; title: string; subtitle: string; description: string; chapters: string; pages: number | null; priceNgn: number; status: string; hasCover: boolean; hasSample: boolean; hasFile: boolean; sold: number; earnedNgn: number; updatedAt: string }
export interface Question { id: string; title: string; section: string; body: string; imageUrl: string; createdAt: string; author: { id: string; name: string }; commentCount: number; saved: boolean }
export interface Reply { id: string; parentId: string | null; body: string; createdAt: string; author: { id: string; name: string }; helpfulCount: number; helpful: boolean; fromFacilitator: boolean }
export interface Idea { id: string; title: string; details: string; status: 'new' | 'accepted' | 'declined'; note: string; createdAt: string }
/** An expert's own page: what they sent us, their public profile once approved, their classes and ideas. */
export interface MyExpert {
  application: { specialty: string; bio: string; location: string; proof: string; photoId: string | null; photoUrl: string; status: 'waiting' | 'approved' | 'declined'; note: string; sentAt: string } | null;
  profile: { id: string; name: string; specialty: string; bio: string; location: string; photoId: string | null; photoUrl: string; visible: boolean } | null;
  ideas: Idea[];
  classes: { id: string; title: string; startsAt: string; state: Webinar['state']; seatsTaken: number; capacity: number | null; feeNgn: number; feePaid: boolean; joinUrl: string }[];
}
export interface Payment { reference: string; purpose: string; subjectId: string; description: string; amountNgn: number; refundedNgn: number; status: string; paidAt: string | null; createdAt: string; checkoutUrl: string; user?: { id: string; name: string } }
export interface Notice { id: string; title: string; body: string; link: string; read: boolean; createdAt: string }
export interface Site { phone: string; email: string; address: string; policies: string; sections: string[] }
