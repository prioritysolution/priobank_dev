export type LoginSettingsFormValues = {
  maxAttempts: string;
  lockMinutes: string;
  dailyResetTime: string;
  minLength: string;
  maxLength: string;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireDigit: boolean;
  requireSpecial: boolean;
  uniquePasswordCount: string;
  expirationEnabled: boolean;
  expirationDays: string;
};

export const LOGIN_SETTINGS_DEFAULTS: LoginSettingsFormValues = {
  maxAttempts: "5",
  lockMinutes: "15",
  dailyResetTime: "00:00",
  minLength: "8",
  maxLength: "32",
  requireUppercase: true,
  requireLowercase: true,
  requireDigit: true,
  requireSpecial: true,
  uniquePasswordCount: "5",
  expirationEnabled: true,
  expirationDays: "90",
};

/** POST /Org/MasterSetup/UpdateSecurityPolicy body */
export type SecurityPolicyPayload = {
  max_attempts: number;
  lock_minutes: number;
  daily_reset_time: string;
  min_chars: number;
  max_chars: number;
  require_upper: boolean;
  require_lower: boolean;
  require_number: boolean;
  require_special: boolean;
  unique_recent: number;
  passwords_expire: boolean;
  expire_days: number;
};
