export const OTP_RESEND_COOLDOWN_SECONDS = 60;
export const OTP_EXPIRES_MINUTES = 10;
export const OTP_LOCK_DAYS = 1;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_LOCK_SECONDS = OTP_LOCK_DAYS * 24 * 60 * 60;

// Loose format check shared by the login form and the OTP API routes
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
