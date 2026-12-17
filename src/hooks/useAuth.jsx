import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  clearAppState,
  DEFAULT_WEBSITE_SETTINGS,
  INITIAL_APP_STATE,
  loadAppState,
  saveAppState,
} from '../services/storageService';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [state, setState] = useState(() => loadAppState());
  const [sessionVerified, setSessionVerified] = useState(() => !loadAppState().token);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Hydrate latest user session from backend on refresh when a token exists
  useEffect(() => {
    if (!state.token) {
      setSessionVerified(false);
      return undefined;
    }
    let active = true;

    authService
      .getCurrentUser(state.token)
      .then(({ user }) => {
        if (!active || !user) return;
        setSessionVerified(true);
        setState((prev) => ({
          ...prev,
          isAuthenticated: true,
          email: user.email || prev.email,
          profile: user.profile || prev.profile,
          website: user.website || prev.website,
          onboardingComplete: Boolean(user.onboardingComplete),
        }));
      })
      .catch((err) => {
        if (active && (err.status === 401 || err.status === 404)) {
          clearAppState();
          setSessionVerified(false);
          setState(INITIAL_APP_STATE);
        }
      });

    return () => {
      active = false;
    };
  }, [state.token]);

  const setDraftEmail = useCallback((email) => {
    setState((prev) => ({ ...prev, email }));
  }, []);

  const setPhoneDraft = useCallback(({ countryCode, phone }) => {
    setState((prev) => ({
      ...prev,
      countryCode: countryCode ?? prev.countryCode,
      phone: phone ?? prev.phone,
    }));
  }, []);

  const registerWithEmail = useCallback(async ({ email, password }) => {
    const { token, user } = await authService.registerWithEmail({
      email,
      password,
    });
    setSessionVerified(true);
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      token,
      authMethod: 'email',
      email: user.email,
      onboardingComplete: false,
      profile: user.profile || { ...INITIAL_APP_STATE.profile },
      website: user.website || { ...DEFAULT_WEBSITE_SETTINGS },
    }));
    return user;
  }, []);

  const loginWithEmail = useCallback(async ({ email, password }) => {
    const { token, user } = await authService.loginWithEmail({
      email,
      password,
    });
    setSessionVerified(true);
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      token,
      authMethod: 'email',
      email: user.email,
      profile: user.profile || prev.profile,
      website: user.website || prev.website,
      onboardingComplete: Boolean(user.onboardingComplete),
    }));
    return user;
  }, []);

  const signInWithOAuth = useCallback(async (provider) => {
    const { token, user } = await authService.signInWithOAuth(provider);
    setSessionVerified(true);
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      token,
      authMethod: provider,
      email: user.email,
      profile: user.profile || prev.profile,
      website: user.website || prev.website,
      onboardingComplete: Boolean(user.onboardingComplete),
    }));
    return user;
  }, []);

  const sendPhoneOtp = useCallback(async ({ countryCode, phone }) => {
    const res = await authService.sendPhoneOtp({ countryCode, phone });
    setState((prev) => ({
      ...prev,
      countryCode,
      phone,
      otpTarget: {
        type: 'phone',
        value: res.target,
      },
    }));
    return res;
  }, []);

  const verifyOtp = useCallback(
    async (code) => {
      const res = await authService.verifyOtp({
        target: state.otpTarget?.value,
        code,
      });
      setSessionVerified(true);
      setState((prev) => ({
        ...prev,
        isAuthenticated: true,
        token: res.token,
        authMethod: prev.otpTarget?.type || 'phone',
        profile: res.user?.profile || prev.profile,
        website: res.user?.website || prev.website,
        onboardingComplete: Boolean(
          res.user?.onboardingComplete ?? prev.onboardingComplete
        ),
      }));
      return res.user;
    },
    [state.otpTarget]
  );

  const requestPasswordReset = useCallback(async (email) => {
    const res = await authService.requestPasswordReset(email);
    setState((prev) => ({
      ...prev,
      resetEmail: res.email,
    }));
    return res;
  }, []);

  const updateProfileDraft = useCallback((patch) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...patch,
      },
    }));
  }, []);

  const setPendingCropImage = useCallback((imageDataUrl) => {
    setState((prev) => ({
      ...prev,
      pendingCropImage: imageDataUrl,
    }));
  }, []);

  const saveCroppedAvatar = useCallback(
    async (croppedDataUrl) => {
      if (state.token) {
        await authService.saveProfile({ avatarUrl: croppedDataUrl }, state.token);
      }
      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          avatarUrl: croppedDataUrl,
        },
        pendingCropImage: '',
      }));
    },
    [state.token]
  );

  const saveProfile = useCallback(
    async (profileData) => {
      if (state.token) {
        await authService.saveProfile(profileData, state.token);
      }
      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          ...profileData,
        },
      }));
    },
    [state.token]
  );

  const updateWebsiteSettings = useCallback(
    (websitePatch) => {
      setState((prev) => ({
        ...prev,
        website: {
          ...prev.website,
          ...websitePatch,
        },
      }));
      if (state.token) {
        authService.saveWebsite(websitePatch, state.token).catch(() => {});
      }
    },
    [state.token]
  );

  const completeOnboarding = useCallback(async () => {
    setState((prev) => ({
      ...prev,
      onboardingComplete: true,
    }));
    if (state.token) {
      await authService.completeOnboarding(state.token).catch(() => {});
    }
  }, [state.token]);

  const logout = useCallback(() => {
    clearAppState();
    setSessionVerified(false);
    setState(INITIAL_APP_STATE);
  }, []);

  const value = useMemo(
    () => ({
      state,
      sessionVerified,
      setDraftEmail,
      setPhoneDraft,
      registerWithEmail,
      loginWithEmail,
      signInWithOAuth,
      sendPhoneOtp,
      verifyOtp,
      requestPasswordReset,
      updateProfileDraft,
      setPendingCropImage,
      saveCroppedAvatar,
      saveProfile,
      updateWebsiteSettings,
      completeOnboarding,
      logout,
    }),
    [
      state,
      sessionVerified,
      setDraftEmail,
      setPhoneDraft,
      registerWithEmail,
      loginWithEmail,
      signInWithOAuth,
      sendPhoneOtp,
      verifyOtp,
      requestPasswordReset,
      updateProfileDraft,
      setPendingCropImage,
      saveCroppedAvatar,
      saveProfile,
      updateWebsiteSettings,
      completeOnboarding,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
