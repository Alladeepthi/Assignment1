const USERS_STORAGE_KEY = 'creators_app_users_v1';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_REGEX = /^[a-zA-Z0-9._]{3,24}$/;
const MOCK_OTP_CODE = '123456';
const RESERVED_USERNAMES = new Set([
  'admin',
  'creators',
  'support',
  'help',
  'official',
  'username',
]);

function createDefaultProfile() {
  return {
    avatarUrl: '',
    firstName: '',
    lastName: '',
    username: '',
  };
}

function createDefaultWebsite() {
  return {
    accentColor: '#6236FF',
    font: 'Geist',
    layout: 'classic',
    tagline: 'Digital creator, designer & independent publisher.',
  };
}

function readUsers() {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeUsers(users) {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota errors
  }
}

function sanitizeUser(user) {
  if (!user) return null;
  const { password: _password, ...safeUser } = user;
  return safeUser;
}

function createError(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function makeToken(userId) {
  return `local_${userId}`;
}

function resolveUserIdFromToken(token) {
  const raw = String(token || '');
  if (!raw.startsWith('local_')) return '';
  return raw.slice(6);
}

function isUsernameTaken(users, username, currentUserId) {
  const normalized = String(username || '')
    .trim()
    .replace(/^@/, '')
    .toLowerCase();
  if (!normalized) return false;
  if (RESERVED_USERNAMES.has(normalized)) return true;
  return users.some(
    (u) =>
      u.id !== currentUserId &&
      String(u.profile?.username || '').toLowerCase() === normalized
  );
}

/**
 * Frontend-only authentication and onboarding service backed by LocalStorage.
 */
export const authService = {
  async checkEmailExists(email) {
    const normalized = String(email || '').trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalized)) return false;
    const users = readUsers();
    return users.some((u) => String(u.email || '').toLowerCase() === normalized);
  },

  async registerWithEmail({ email, password }) {
    const normalized = String(email || '').trim().toLowerCase();
    const rawPassword = String(password || '');

    if (!EMAIL_REGEX.test(normalized)) {
      throw createError('Please enter a valid email address.', 400);
    }
    if (rawPassword.length < 8) {
      throw createError('Password must be at least 8 characters.', 400);
    }

    const users = readUsers();
    const existing = users.find(
      (u) => String(u.email || '').toLowerCase() === normalized
    );
    if (existing) {
      const prov = String(existing.provider || 'email').toLowerCase();
      if (!existing.password && (prov === 'google' || prov === 'apple')) {
        const providerLabel = prov === 'google' ? 'Google' : 'Apple';
        throw createError(
          `This email is already registered via ${providerLabel}. Please sign in with ${providerLabel}.`,
          409
        );
      }
      throw createError(
        'An account with this email already exists. Please sign in.',
        409
      );
    }

    const newUser = {
      id: `usr_${Date.now()}`,
      email: normalized,
      phone: '',
      provider: 'email',
      password: rawPassword,
      profile: createDefaultProfile(),
      website: createDefaultWebsite(),
      onboardingComplete: false,
      createdAt: new Date().toISOString(),
    };

    writeUsers([...users, newUser]);
    return { token: makeToken(newUser.id), user: sanitizeUser(newUser) };
  },

  async loginWithEmail({ email, password }) {
    const normalized = String(email || '').trim().toLowerCase();
    const rawPassword = String(password || '');

    if (!EMAIL_REGEX.test(normalized) || !rawPassword) {
      throw createError('Email and password are required.', 400);
    }

    const users = readUsers();
    const user = users.find(
      (u) => String(u.email || '').toLowerCase() === normalized
    );
    if (!user) {
      throw createError('No account found with this email address.', 404);
    }

    if (!user.password) {
      const prov = String(user.provider || '').toLowerCase();
      const providerLabel =
        prov === 'google'
          ? 'Google'
          : prov === 'apple'
          ? 'Apple'
          : prov === 'phone'
          ? 'Mobile OTP'
          : 'social';
      throw createError(
        `This email uses ${providerLabel} sign-in. Please continue with ${providerLabel}.`,
        400
      );
    }

    if (user.password !== rawPassword) {
      throw createError('Incorrect password. Please try again.', 401);
    }

    return { token: makeToken(user.id), user: sanitizeUser(user) };
  },

  async signInWithOAuth(provider) {
    const prov = String(provider || '').trim().toLowerCase();
    if (prov !== 'google' && prov !== 'apple') {
      throw createError('Unsupported OAuth provider.', 400);
    }

    const email =
      prov === 'google' ? 'creator.demo@gmail.com' : 'creator.demo@icloud.com';
    const users = readUsers();
    let user = users.find(
      (u) => String(u.email || '').toLowerCase() === email
    );

    if (!user) {
      user = {
        id: `usr_${prov}_${Date.now()}`,
        email,
        phone: '',
        provider: prov,
        profile: createDefaultProfile(),
        website: createDefaultWebsite(),
        onboardingComplete: false,
        createdAt: new Date().toISOString(),
      };
      writeUsers([...users, user]);
    }

    return {
      token: makeToken(user.id),
      providerLabel: prov === 'google' ? 'Google' : 'Apple',
      user: sanitizeUser(user),
    };
  },

  async sendPhoneOtp({ countryCode, phone }) {
    const digits = String(phone || '').replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      throw createError('Please enter a valid mobile number.', 400);
    }
    const target = `${String(countryCode || '+1').trim()} ${String(
      phone || ''
    ).trim()}`.trim();

    return {
      target,
      expiresInSeconds: 30,
      mockCodeHint: MOCK_OTP_CODE,
    };
  },

  async verifyOtp({ target, code }) {
    const normalizedTarget = String(target || '').trim();
    const normalizedCode = String(code || '').trim();

    if (!normalizedTarget || normalizedCode.length !== 6) {
      throw createError('Phone target and 6-digit code are required.', 400);
    }
    if (normalizedCode !== MOCK_OTP_CODE) {
      throw createError(
        `Invalid verification code. Enter ${MOCK_OTP_CODE} to verify.`,
        400
      );
    }

    const users = readUsers();
    let user = users.find((u) => u.phone === normalizedTarget);
    if (!user) {
      user = {
        id: `usr_phone_${Date.now()}`,
        email: '',
        phone: normalizedTarget,
        provider: 'phone',
        profile: createDefaultProfile(),
        website: createDefaultWebsite(),
        onboardingComplete: false,
        createdAt: new Date().toISOString(),
      };
      writeUsers([...users, user]);
    }

    return {
      verified: true,
      token: makeToken(user.id),
      user: sanitizeUser(user),
    };
  },

  async requestPasswordReset(email) {
    const normalized = String(email || '').trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalized)) {
      throw createError('Please enter a valid email address.', 400);
    }
    return { email: normalized, sent: true };
  },

  async getCurrentUser(token) {
    const userId = resolveUserIdFromToken(token);
    if (!userId) {
      throw createError('Invalid or expired session token.', 401);
    }
    const users = readUsers();
    const user = users.find((u) => u.id === userId);
    if (!user) {
      throw createError('Session expired. Please sign in again.', 401);
    }
    return { user: sanitizeUser(user) };
  },

  async checkUsernameAvailable(username, token) {
    const normalized = String(username || '')
      .trim()
      .replace(/^@/, '')
      .toLowerCase();
    if (!USERNAME_REGEX.test(normalized)) {
      throw createError(
        'Use 3–24 letters, numbers, dots, or underscores.',
        400
      );
    }
    const users = readUsers();
    const currentUserId = resolveUserIdFromToken(token);
    const taken = isUsernameTaken(users, normalized, currentUserId);
    return {
      available: !taken,
      message: taken ? 'Username is already taken.' : '',
    };
  },

  async saveProfile(profilePatch, token) {
    const userId = resolveUserIdFromToken(token);
    const users = readUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) {
      throw createError('User not found.', 404);
    }

    const nextProfile = {
      ...(users[idx].profile || createDefaultProfile()),
      ...profilePatch,
    };
    if (nextProfile.username) {
      nextProfile.username = String(nextProfile.username)
        .trim()
        .replace(/^@/, '')
        .toLowerCase();
      if (!USERNAME_REGEX.test(nextProfile.username)) {
        throw createError(
          'Use 3–24 letters, numbers, dots, or underscores for username.',
          400
        );
      }
      if (isUsernameTaken(users, nextProfile.username, userId)) {
        throw createError('Username is already taken.', 409);
      }
    }

    users[idx] = { ...users[idx], profile: nextProfile };
    writeUsers(users);
    return { user: sanitizeUser(users[idx]) };
  },

  async saveWebsite(websitePatch, token) {
    const userId = resolveUserIdFromToken(token);
    const users = readUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) {
      return { user: null };
    }

    users[idx] = {
      ...users[idx],
      website: {
        ...(users[idx].website || createDefaultWebsite()),
        ...websitePatch,
      },
    };
    writeUsers(users);
    return { user: sanitizeUser(users[idx]) };
  },

  async completeOnboarding(token) {
    const userId = resolveUserIdFromToken(token);
    const users = readUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) {
      return { user: null };
    }

    users[idx] = { ...users[idx], onboardingComplete: true };
    writeUsers(users);
    return { user: sanitizeUser(users[idx]) };
  },
};
