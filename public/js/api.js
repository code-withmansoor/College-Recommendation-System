/**
 * Centralized API client. All frontend fetch calls go through here so
 * base URL, auth headers, and error handling live in one place.
 */
const API = (() => {
  const BASE_URL = '/api';

  function getSession() {
    const raw = localStorage.getItem('crs_session');
    return raw ? JSON.parse(raw) : null;
  }

  function setSession(session) {
    localStorage.setItem('crs_session', JSON.stringify(session));
  }

  function clearSession() {
    localStorage.removeItem('crs_session');
  }

  function getUser() {
    const s = getSession();
    return s?.user || null;
  }

  async function request(method, endpoint, body, opts = {}) {
    const session = getSession();
    const headers = { 'Content-Type': 'application/json' };
    if (session?.access_token && !opts.noAuth) {
      headers.Authorization = `Bearer ${session.access_token}`;
    }

    const res = await fetch(BASE_URL + endpoint, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    let json;
    try {
      json = await res.json();
    } catch {
      json = { success: false, message: 'Unexpected server response.' };
    }

    if (res.status === 401 && !opts.noAuth) {
      clearSession();
    }

    if (!json.success) {
      throw new Error(json.message || 'Request failed.');
    }
    return json;
  }

  return {
    get: (endpoint, opts) => request('GET', endpoint, null, opts),
    post: (endpoint, body, opts) => request('POST', endpoint, body, opts),
    put: (endpoint, body, opts) => request('PUT', endpoint, body, opts),
    del: (endpoint, opts) => request('DELETE', endpoint, null, opts),
    getSession,
    setSession,
    clearSession,
    getUser,
  };
})();
