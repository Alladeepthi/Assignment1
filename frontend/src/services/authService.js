import { resolveApiBase } from '../utils/apiBase';

const API_BASE = resolveApiBase();

async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      'Unable to reach the backend server. Make sure the backend is running on port 5000.'
    );
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.message || 'Request failed.');
    err.status = response.status;
    throw err;
  }

  return data;
}

/**
 * Pure frontend API client connected to the Express backend.
 */
export const authService = {
  async checkEmailExists(email) {
    try {
      const data = await apiRequest('/auth/check-email', {
        method: 'POST',
        body: { email },
      });
      return Boolean(data.exists);
    } catch {
      return false;
    }
  },

  registerWithEmail({ email, password }) {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: { email, password },
    });
  },

  loginWithEmail({ email, password }) {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
  },

  signInWithOAuth(provider) {
    return apiRequest(`/auth/oauth/${provider}`, {
      method: 'POST',
    });
  },

  sendPhoneOtp({ countryCode, phone }) {
    return apiRequest('/auth/phone/send-otp', {
      method: 'POST',
      body: { countryCode, phone },
    });
  },

  verifyOtp({ target, code }) {
    return apiRequest('/auth/phone/verify-otp', {
      method: 'POST',
      body: { target, code },
    });
  },

  requestPasswordReset(email) {
    return apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: { email },
    });
  },

  getCurrentUser(token) {
    return apiRequest('/auth/me', {
      method: 'GET',
      token,
    });
  },

  saveProfile(profile, token) {
    return apiRequest('/onboarding/profile', {
      method: 'PUT',
      body: profile,
      token,
    });
  },

  async checkUsernameAvailable(username, token) {
    const normalized = String(username || '')
      .trim()
      .replace(/^@/, '')
      .toLowerCase();
    const encoded = encodeURIComponent(normalized);
    return apiRequest(`/onboarding/check-username?username=${encoded}`, {
      method: 'GET',
      token,
    });
  },

  saveWebsite(website, token) {
    return apiRequest('/onboarding/website', {
      method: 'PUT',
      body: website,
      token,
    });
  },

  completeOnboarding(token) {
    return apiRequest('/onboarding/complete', {
      method: 'POST',
      token,
    });
  },
};
