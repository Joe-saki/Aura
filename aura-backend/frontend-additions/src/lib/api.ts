// src/lib/api.ts
// Central API client — handles JWT access tokens + silent refresh.

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

let _accessToken: string | null = null;

export function setAccessToken(t: string | null) { _accessToken = t; }
export function getAccessToken() { return _accessToken; }

// ── Core fetch wrapper ────────────────────────────────────────
async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string>),
  };

  if (_accessToken) headers['Authorization'] = `Bearer ${_accessToken}`;

  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers,
    credentials: 'include', // send httpOnly refresh_token cookie
  });

  // Access token expired → try silent refresh once
  if (res.status === 401) {
    const body = await res.clone().json().catch(() => ({}));
    if (body?.code === 'TokenExpiredError') {
      const refreshed = await silentRefresh();
      if (refreshed) {
        headers['Authorization'] = `Bearer ${_accessToken}`;
        return fetch(`${BASE}${path}`, { ...init, headers, credentials: 'include' });
      }
    }
  }

  return res;
}

async function silentRefresh(): Promise<boolean> {
  try {
    const res = await fetch(`${BASE}/api/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });
    if (!res.ok) return false;
    const { access } = await res.json();
    setAccessToken(access);
    return true;
  } catch {
    return false;
  }
}

// ── Typed helpers ─────────────────────────────────────────────
async function get<T>(path: string): Promise<T> {
  const res = await apiFetch(path);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new ApiError(err.error ?? 'Request failed', res.status);
  }
  return res.json();
}

async function post<T>(path: string, body?: unknown): Promise<T> {
  const res = await apiFetch(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new ApiError(err.error ?? 'Request failed', res.status);
  }
  return res.json();
}

async function patch<T>(path: string, body?: unknown): Promise<T> {
  const res = await apiFetch(path, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new ApiError(err.error ?? 'Request failed', res.status);
  }
  return res.json();
}

async function del<T>(path: string): Promise<T> {
  const res = await apiFetch(path, { method: 'DELETE' });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new ApiError(err.error ?? 'Request failed', res.status);
  }
  return res.json();
}

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

// ── Auth ──────────────────────────────────────────────────────
export const auth = {
  register: (body: { name: string; email: string; password: string; goal?: string }) =>
    post<{ access: string; user: RemoteUser }>('/api/auth/register', body),

  login: (body: { email: string; password: string }) =>
    post<{ access: string; user: RemoteUser }>('/api/auth/login', body),

  me: () => get<RemoteUser & { goal: string; streak: number }>('/api/auth/me'),

  logout: () => post<{ message: string }>('/api/auth/logout'),

  googleUrl: () => `${BASE}/api/auth/google`,
};

// ── Mood ──────────────────────────────────────────────────────
export const mood = {
  log:    (body: { score: number; note?: string }) =>
    post<MoodEntry>('/api/mood', body),

  list:   (limit = 30) =>
    get<MoodEntry[]>(`/api/mood?limit=${limit}`),

  remove: (id: string) =>
    del<{ deleted: boolean }>(`/api/mood/${id}`),
};

// ── Profile ───────────────────────────────────────────────────
export const profile = {
  get:    () => get<RemoteUser & { goal: string; streak: number }>('/api/profile'),
  update: (body: { name?: string; goal?: string }) => patch('/api/profile', body),
};

// ── Journal ───────────────────────────────────────────────────
export const journal = {
  save:   (body: { content: string; prompt?: string }) =>
    post<JournalEntry>('/api/journal', body),

  list:   (page = 1, limit = 20) =>
    get<{ entries: JournalEntry[]; total: number }>(`/api/journal?page=${page}&limit=${limit}`),

  remove: (id: string) =>
    del<{ deleted: boolean }>(`/api/journal/${id}`),
};

// ── Types ─────────────────────────────────────────────────────
export type RemoteUser = {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  created_at: string;
};

export type MoodEntry = {
  id: string;
  score: number;
  note: string;
  date: string;
  logged_at: string;
  created_at: string;
};

export type JournalEntry = {
  id: string;
  content: string;
  prompt?: string;
  word_count: number;
  created_at: string;
};
