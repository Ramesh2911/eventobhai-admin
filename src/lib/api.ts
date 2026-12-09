const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function getToken() {
  return localStorage.getItem('eb_admin_token');
}

export function setSession(token: string, user: unknown) {
  localStorage.setItem('eb_admin_token', token);
  localStorage.setItem('eb_admin_user', JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem('eb_admin_token');
  localStorage.removeItem('eb_admin_user');
}

export function getUser<T = any>(): T | null {
  try {
    const raw = localStorage.getItem('eb_admin_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function request<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(options.headers as any) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  const json = await res.json().catch(() => ({}));

  if (res.status === 401) {
    clearSession();
    window.location.href = '/admin/login';
    throw new ApiError('Session expired', 401);
  }
  if (!res.ok) {
    throw new ApiError(json.message || json.error || `Request failed (${res.status})`, res.status);
  }
  return (json.data ?? json) as T;
}

export const api = {
  get: <T = any>(path: string) => request<T>(path),
  post: <T = any>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body ?? {}) }),
  put: <T = any>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PUT', body: JSON.stringify(body ?? {}) }),
  patch: <T = any>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body: JSON.stringify(body ?? {}) }),
  del: <T = any>(path: string) => request<T>(path, { method: 'DELETE' }),
};

/** Upload a file via multipart/form-data (field name: "file"). */
export async function uploadFile<T = any>(path: string, file: File | Blob, fieldName = 'file'): Promise<T> {
  const fd = new FormData();
  fd.append(fieldName, file, (file as File).name || 'upload.jpg');
  const headers: Record<string, string> = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { method: 'POST', body: fd, headers });
  const json = await res.json().catch(() => ({}));

  if (res.status === 401) {
    clearSession();
    window.location.href = '/admin/login';
    throw new ApiError('Session expired', 401);
  }
  if (!res.ok) throw new ApiError(json.message || `Upload failed (${res.status})`, res.status);
  return (json.data ?? json) as T;
}

export function qs(params: Record<string, string | number | undefined | null>) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') sp.set(k, String(v));
  });
  const s = sp.toString();
  return s ? `?${s}` : '';
}
