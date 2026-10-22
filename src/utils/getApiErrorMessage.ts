import axios from "axios";

// Validation errors can arrive as `{ field: "msg" }` or `{ field: ["msg"] }`;
// passing those objects to a toast crashes React, so flatten them to text.
const toText = (value: unknown): string | undefined => {
  if (typeof value === "string") {
    const text = value.trim();
    return text !== "" && text !== "Error Found" ? text : undefined;
  }
  if (Array.isArray(value)) {
    const parts = value.map(toText).filter(Boolean);
    return parts.length ? parts.join(", ") : undefined;
  }
  if (value && typeof value === "object") {
    const parts = Object.values(value).map(toText).filter(Boolean);
    return parts.length ? parts.join(", ") : undefined;
  }
  return undefined;
};

// APIs put the reason in `details`, `error` or `message`; "Error Found" is a
// generic placeholder, not a reason.
export const getResponseMessage = (data: any, fallback: string) =>
  [data?.details, data?.error, data?.message].map(toText).find(Boolean) ??
  fallback;

export const getApiErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    return getResponseMessage(error.response?.data, fallback);
  }
  return fallback;
};
