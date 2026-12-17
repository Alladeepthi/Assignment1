export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const USERNAME_REGEX = /^[a-zA-Z0-9._]{3,24}$/;

export const MAX_PROFILE_IMAGE_MB =
  Number(import.meta.env?.VITE_MAX_IMAGE_SIZE_MB) || 2;
export const MAX_PROFILE_IMAGE_BYTES = MAX_PROFILE_IMAGE_MB * 1024 * 1024;

export const RESERVED_DEMO_USERNAMES = new Set([
  'admin',
  'creators',
  'support',
  'help',
  'official',
  'username',
]);

export function isValidEmail(email) {
  return EMAIL_REGEX.test(String(email || '').trim());
}

export function validateEmail(email) {
  const trimmed = String(email || '').trim();
  if (!trimmed) return 'Email address is required.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address.';
  return '';
}

export function validatePassword(password, { isSignup = false } = {}) {
  const val = String(password || '');
  if (!val) return 'Password is required.';

  if (isSignup) {
    const hasLength = val.length >= 8;
    const hasUpper = /[A-Z]/.test(val);
    const hasLower = /[a-z]/.test(val);
    const hasNumber = /\d/.test(val);

    if (!hasLength || !hasUpper || !hasLower || !hasNumber) {
      return 'Use at least 8 characters with uppercase, lowercase, and a number.';
    }
  }
  return '';
}

export function normalizePhoneDigits(phone) {
  return String(phone || '').replace(/\D/g, '');
}

export function isValidPhone(phone) {
  const digits = normalizePhoneDigits(phone);
  return digits.length >= 7 && digits.length <= 15;
}

export function validatePhone(phone) {
  const digits = normalizePhoneDigits(phone);
  if (!digits) return 'Mobile number is required.';
  if (digits.length < 7 || digits.length > 15) {
    return 'Please enter a valid mobile number (7–15 digits).';
  }
  return '';
}

export function validateRequiredName(value, label) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return `${label} is required.`;
  if (trimmed.length < 2) return `${label} must be at least 2 characters.`;
  return '';
}

export function validateUsername(username) {
  const trimmed = String(username || '').trim().replace(/^@/, '');
  if (!trimmed) return 'Username is required.';
  if (!USERNAME_REGEX.test(trimmed)) {
    return 'Use 3–24 letters, numbers, dots, or underscores.';
  }
  return '';
}

export function validateProfileImageFile(file) {
  if (!file) return 'Profile picture is required.';
  if (!file.type.startsWith('image/')) {
    return 'Please select a valid image file (PNG, JPG, or WebP).';
  }
  if (file.size > MAX_PROFILE_IMAGE_BYTES) {
    return `Image is too large. Please upload a file under ${MAX_PROFILE_IMAGE_MB} MB.`;
  }
  return '';
}
