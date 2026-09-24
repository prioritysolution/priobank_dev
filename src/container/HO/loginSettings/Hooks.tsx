"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import toast from "react-hot-toast";
import {
  getSecurityPolicyApi,
  updateSecurityPolicyApi,
} from "./LoginSettingsApi";
import {
  LOGIN_SETTINGS_DEFAULTS,
  type LoginSettingsFormValues,
  type SecurityPolicyPayload,
} from "./loginSettingsTypes";

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

const intInRange = (label: string, min: number, max: number) =>
  yup
    .string()
    .required(`${label} is required`)
    .test(
      "int-range",
      `Enter a whole number from ${min} to ${max}.`,
      (value) => {
        if (value === undefined || value === null || value === "") return false;
        if (!/^\d+$/.test(String(value).trim())) return false;
        const num = Number(value);
        return Number.isInteger(num) && num >= min && num <= max;
      },
    );

const formSchema = yup.object({
  maxAttempts: intInRange("Maximum attempts", 1, 20),
  lockMinutes: intInRange("Lock duration", 1, 1440),
  dailyResetTime: yup
    .string()
    .required("Daily reset time is required")
    .matches(TIME_PATTERN, "Choose a valid time of day."),
  minLength: intInRange("Minimum characters", 6, 64),
  maxLength: intInRange("Maximum characters", 6, 128).test(
    "gte-min",
    "Maximum length must be at least the minimum.",
    function (value) {
      const min = Number(this.parent.minLength);
      const max = Number(value);
      if (Number.isNaN(min) || Number.isNaN(max)) return true;
      return max >= min;
    },
  ),
  requireUppercase: yup.boolean().required(),
  requireLowercase: yup.boolean().required(),
  requireDigit: yup.boolean().required(),
  requireSpecial: yup.boolean().required(),
  uniquePasswordCount: intInRange("Unique recent passwords", 0, 24),
  expirationEnabled: yup.boolean().required(),
  expirationDays: yup.string().when("expirationEnabled", {
    is: true,
    then: () => intInRange("Expire after (days)", 1, 365),
    otherwise: (schema) => schema.notRequired().nullable(),
  }),
});

const toInt = (value: string | number | null | undefined, fallback: number) => {
  const num = Number(value);
  return Number.isFinite(num) ? Math.trunc(num) : fallback;
};

const toBool = (value: unknown, fallback = false) => {
  if (typeof value === "boolean") return value;
  if (value === 1 || value === "1" || value === "true") return true;
  if (value === 0 || value === "0" || value === "false") return false;
  return fallback;
};

const normalizeDailyResetTime = (value: unknown): string => {
  const raw = String(value ?? "").trim();
  if (TIME_PATTERN.test(raw)) return raw;
  // Accept HH:mm:ss from API / DB
  const match = raw.match(/^([01]\d|2[0-3]):([0-5]\d)/);
  if (match) return `${match[1]}:${match[2]}`;
  return LOGIN_SETTINGS_DEFAULTS.dailyResetTime;
};

const mapApiToForm = (details: any): LoginSettingsFormValues => {
  const row = Array.isArray(details) ? details[0] : details;
  if (!row || typeof row !== "object") return LOGIN_SETTINGS_DEFAULTS;

  return {
    maxAttempts: String(
      row.max_attempts ?? row.Max_Attempts ?? LOGIN_SETTINGS_DEFAULTS.maxAttempts,
    ),
    lockMinutes: String(
      row.lock_minutes ?? row.Lock_Minutes ?? LOGIN_SETTINGS_DEFAULTS.lockMinutes,
    ),
    dailyResetTime: normalizeDailyResetTime(
      row.daily_reset_time ?? row.Daily_Reset_Time,
    ),
    minLength: String(
      row.min_chars ??
        row.Min_Chars ??
        row.min_length ??
        LOGIN_SETTINGS_DEFAULTS.minLength,
    ),
    maxLength: String(
      row.max_chars ??
        row.Max_Chars ??
        row.max_length ??
        LOGIN_SETTINGS_DEFAULTS.maxLength,
    ),
    requireUppercase: toBool(
      row.require_upper ?? row.Require_Upper ?? row.require_uppercase,
      LOGIN_SETTINGS_DEFAULTS.requireUppercase,
    ),
    requireLowercase: toBool(
      row.require_lower ?? row.Require_Lower ?? row.require_lowercase,
      LOGIN_SETTINGS_DEFAULTS.requireLowercase,
    ),
    requireDigit: toBool(
      row.require_number ?? row.Require_Number ?? row.require_digit,
      LOGIN_SETTINGS_DEFAULTS.requireDigit,
    ),
    requireSpecial: toBool(
      row.require_special ?? row.Require_Special,
      LOGIN_SETTINGS_DEFAULTS.requireSpecial,
    ),
    uniquePasswordCount: String(
      row.unique_recent ??
        row.Unique_Recent ??
        row.unique_password_count ??
        LOGIN_SETTINGS_DEFAULTS.uniquePasswordCount,
    ),
    expirationEnabled: toBool(
      row.passwords_expire ?? row.Passwords_Expire ?? row.expiration_enabled,
      LOGIN_SETTINGS_DEFAULTS.expirationEnabled,
    ),
    expirationDays: String(
      row.expire_days ??
        row.Expire_Days ??
        row.expiration_days ??
        LOGIN_SETTINGS_DEFAULTS.expirationDays,
    ),
  };
};

const buildPayload = (data: LoginSettingsFormValues): SecurityPolicyPayload => ({
  max_attempts: toInt(data.maxAttempts, 5),
  lock_minutes: toInt(data.lockMinutes, 15),
  daily_reset_time: data.dailyResetTime,
  min_chars: toInt(data.minLength, 8),
  max_chars: toInt(data.maxLength, 32),
  require_upper: !!data.requireUppercase,
  require_lower: !!data.requireLowercase,
  require_number: !!data.requireDigit,
  require_special: !!data.requireSpecial,
  unique_recent: toInt(data.uniquePasswordCount, 5),
  passwords_expire: !!data.expirationEnabled,
  // API requires expire_days ≥ 1 even when passwords_expire is false
  expire_days: Math.max(1, toInt(data.expirationDays, 90)),
});

const isSuccess = (res: any) => {
  const msg = String(res?.data?.message || "").toLowerCase();
  return (
    res?.status === 200 &&
    (msg === "success" || msg === "data found" || msg === "updated")
  );
};

const successToastText = (res: any, fallback: string) => {
  const details = res?.data?.details;
  if (typeof details === "string" && details.trim()) return details;
  const message = res?.data?.message;
  if (typeof message === "string" && message.trim() && message.toLowerCase() !== "success") {
    return message;
  }
  return fallback;
};

export const useLoginSettingsHook = () => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const form = useForm<LoginSettingsFormValues>({
    resolver: yupResolver(formSchema) as any,
    defaultValues: LOGIN_SETTINGS_DEFAULTS,
    mode: "onBlur",
  });

  const loadSettings = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getSecurityPolicyApi();
      if (isSuccess(res) || res?.status === 200) {
        const details = res?.data?.details ?? res?.data?.Data;
        if (details && typeof details === "object") {
          form.reset(mapApiToForm(details));
          return;
        }
      }
      form.reset(LOGIN_SETTINGS_DEFAULTS);
    } catch (error: any) {
      form.reset(LOGIN_SETTINGS_DEFAULTS);
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Failed to load security policy",
      );
    } finally {
      setLoading(false);
    }
  }, [form]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleSave = async (data: LoginSettingsFormValues) => {
    try {
      setSaving(true);
      const payload = buildPayload(data);
      const res = await updateSecurityPolicyApi(payload);

      if (isSuccess(res)) {
        toast.success(
          successToastText(res, "Security policy saved successfully"),
        );
        await loadSettings();
        return true;
      }

      toast.error(
        (typeof res?.data?.details === "string" && res.data.details) ||
          res?.data?.message ||
          "Failed to save security policy",
      );
      return false;
    } catch (error: any) {
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Failed to save security policy",
      );
      return false;
    } finally {
      setSaving(false);
    }
  };

  return {
    form,
    loading,
    saving,
    handleSave,
  };
};
