import { offlineQueue } from './offline';

const API = 'https://velora-api-production-d342.up.railway.app';
let _token: string | null = localStorage.getItem('v_token');

export const api = {
  token()     { return _token; },
  isLoggedIn(){ return !!_token; },
  user()      { const u = localStorage.getItem('v_user'); return u ? JSON.parse(u) : null; },

  _save(d: any) {
    _token = d.accessToken;
    localStorage.setItem('v_token',   d.accessToken);
    localStorage.setItem('v_refresh', d.refreshToken);
    localStorage.setItem('v_user',    JSON.stringify(d.user));
  },

  clear() {
    _token = null;
    ['v_token','v_refresh','v_user'].forEach(k => localStorage.removeItem(k));
  },

  async req<T>(path: string, opts: RequestInit & { body?: any } = {}): Promise<T> {
    const h: Record<string,string> = { 'Content-Type': 'application/json' };
    if (_token) h['Authorization'] = `Bearer ${_token}`;
    
    try {
      const r = await fetch(`${API}${path}`, { ...opts, headers: h, body: opts.body ? JSON.stringify(opts.body) : undefined });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || d.errors?.[0]?.msg || 'Request failed');
      return d;
    } catch (err: any) {
      // If offline or network error, queue the request
      if (!navigator.onLine && opts.method !== 'GET' && this.isLoggedIn()) {
        console.log(`[Offline] Queuing ${opts.method || 'GET'} ${path}`);
        await offlineQueue.add(opts.method || 'GET', path, opts.body);
        throw new Error('Request queued for sync when online');
      }
      throw err;
    }
  },

  async register(email: string, password: string, name?: string) {
    const d = await this.req<any>('/api/auth/register', { method: 'POST', body: { email, password, name } });
    this._save(d); return d;
  },

  async login(email: string, password: string) {
    const d = await this.req<any>('/api/auth/login', { method: 'POST', body: { email, password } });
    this._save(d); return d;
  },

  async logout() {
    const r = localStorage.getItem('v_refresh');
    try { await this.req('/api/auth/logout', { method: 'POST', body: { refreshToken: r } }); } catch {}
    this.clear();
  },

  getBabies()           { return this.req<any[]>('/api/babies'); },
  createBaby(b: any)    { return this.req<any>('/api/babies', { method: 'POST', body: b }); },
  startSleep(id: string){ return this.req<any>('/api/sleep/start', { method: 'POST', body: { babyId: id } }); },
  pauseSleep(id: string){ return this.req<any>(`/api/sleep/${id}/pause`, { method: 'PATCH' }); },
  stopSleep(id: string) { return this.req<any>(`/api/sleep/${id}/stop`,  { method: 'PATCH' }); },
  logFeed(b: any)       { return this.req<any>('/api/feed',   { method: 'POST', body: b }); },
  logDiaper(b: any)     { return this.req<any>('/api/diaper', { method: 'POST', body: b }); },
  getNotes()            { return this.req<any[]>('/api/notes'); },
  addNote(b: any)       { return this.req<any>('/api/notes', { method: 'POST', body: b }); },
  exportNotes(id: string){ return this.req<any>(`/api/notes/export/baby/${id}`); },
  gentleMode(v: boolean){ return this.req<any>('/api/auth/gentle-mode', { method: 'PATCH', body: { gentleMode: v } }); },
};
