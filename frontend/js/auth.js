/* =========================================================================
   Sriyani Clothing Shop — Session auth against the Spring Boot API
   ========================================================================= */

const Auth = (() => {
  let currentUser = null;

  async function refresh() {
    try {
      const res = await fetch('/api/auth/me', { credentials: 'include' });
      currentUser = res.ok ? await res.json() : null;
    } catch {
      currentUser = null;
    }
    return currentUser;
  }

  async function login(email, password) {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.message || 'Invalid email or password.');
    }
    currentUser = await res.json();
    return currentUser;
  }

  async function register(name, email, password) {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.message || 'Could not create your account.');
    }
    return res.json();
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    currentUser = null;
  }

  function user() {
    return currentUser;
  }

  return { refresh, login, register, logout, user };
})();
