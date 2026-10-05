// 4 letters (bank), a literal 0, then 6 alphanumerics (branch).
export const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;
export const IFSC_LENGTH = 11;

export const normalizeIfsc = (value?: string | null) =>
  (value ?? "").trim().toUpperCase();

export const isValidIfsc = (value?: string | null) =>
  IFSC_REGEX.test(normalizeIfsc(value));
