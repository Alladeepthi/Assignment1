const STATE_STORAGE_KEY = 'creators_app_session_v1';

export const DEFAULT_WEBSITE_SETTINGS = {
  accentColor: '#6236FF',
  font: 'Geist',
  layout: 'classic',
  tagline: 'Digital creator, designer & independent publisher.',
};

export const INITIAL_APP_STATE = {
  isAuthenticated: false,
  token: '',
  authMethod: null, // 'email' | 'phone' | 'google' | 'apple'
  email: '',
  phone: '',
  countryCode: '+1',
  otpTarget: null, // { type: 'phone' | 'email', value: string }
  resetEmail: '',
  profile: {
    avatarUrl: '',
    firstName: '',
    lastName: '',
    username: '',
  },
  pendingCropImage: '',
  website: { ...DEFAULT_WEBSITE_SETTINGS },
  onboardingComplete: false,
};

export function loadAppState() {
  try {
    const raw = localStorage.getItem(STATE_STORAGE_KEY);
    if (!raw) return INITIAL_APP_STATE;
    const parsed = JSON.parse(raw);
    const hasValidToken = Boolean(parsed.token && !String(parsed.token).startsWith('mock_'));
    return {
      ...INITIAL_APP_STATE,
      ...parsed,
      isAuthenticated: hasValidToken ? Boolean(parsed.isAuthenticated) : false,
      token: hasValidToken ? parsed.token : '',
      profile: {
        ...INITIAL_APP_STATE.profile,
        ...(parsed.profile || {}),
      },
      website: {
        ...DEFAULT_WEBSITE_SETTINGS,
        ...(parsed.website || {}),
      },
    };
  } catch {
    return INITIAL_APP_STATE;
  }
}

export function saveAppState(state) {
  try {
    localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearAppState() {
  try {
    localStorage.removeItem(STATE_STORAGE_KEY);
    localStorage.removeItem('creators_app_bookings_v1');
    localStorage.removeItem('creators_app_bookings_v2');
    localStorage.removeItem('creators_app_bookings_v3');
  } catch {
    // Ignore storage errors
  }
}
