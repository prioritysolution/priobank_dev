import { NextRequest, NextResponse } from "next/server";

export const TOKEN_COOKIE = "PrioSupportToken";
export const TOKEN_MAX_AGE = 30 * 24 * 60 * 60;
export const TOKEN_PATH = "/api/support";

export type TicketEnvelope = {
  success?: boolean;
  message?: string;
  data?: unknown;
  errors?: unknown;
};

export type StoredToken = { token: string; phone: string };

const ticketBaseUrl = () =>
  String(process.env.TICKET_API_URL ?? "").replace(/\/+$/, "");

export const json = (
  status: number,
  body: TicketEnvelope & Record<string, unknown>,
) => NextResponse.json(body, { status });

// apiConfig logs the user out on any 401, so ticket-token failures must not
// reach the browser as 401.
export const clientStatus = (status: number) => (status === 401 ? 403 : status);

export const readStoredToken = (request: NextRequest): StoredToken | null => {
  const raw = request.cookies.get(TOKEN_COOKIE)?.value;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as StoredToken;
    return parsed?.token && parsed?.phone ? parsed : null;
  } catch {
    return null;
  }
};

export const clearStoredToken = (response: NextResponse) => {
  response.cookies.set(TOKEN_COOKIE, "", { path: TOKEN_PATH, maxAge: 0 });
  return response;
};

export const callTicketApi = async (
  path: string,
  init: {
    method: "GET" | "POST";
    headers: Record<string, string>;
    body?: string;
  },
) => {
  const res = await fetch(`${ticketBaseUrl()}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      "X-Api-Key": String(process.env.TICKET_API_KEY),
      ...init.headers,
    },
    cache: "no-store",
  });
  const payload = (await res.json().catch(() => ({}))) as TicketEnvelope;
  return { status: res.status, payload };
};

export const missingConfig = () =>
  !ticketBaseUrl() || !process.env.TICKET_API_KEY
    ? json(500, {
        success: false,
        message: "Support ticket service is not configured.",
        data: null,
      })
    : null;

export const unreachable = () =>
  json(502, {
    success: false,
    message: "Unable to reach the support ticket service.",
    data: null,
  });
