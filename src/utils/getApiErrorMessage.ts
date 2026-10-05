import axios from "axios";

// APIs put the reason in `details`, `error` or `message`; "Error Found" is a
// generic placeholder, not a reason.
export const getApiErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    const data: any = error.response?.data;
    const message = [data?.details, data?.error, data?.message].find(
      (m) => typeof m === "string" && m.trim() !== "" && m !== "Error Found",
    );
    if (message) return message;
  }
  return fallback;
};
