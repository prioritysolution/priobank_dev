import { NextRequest } from "next/server";
import {
  TOKEN_COOKIE,
  TOKEN_MAX_AGE,
  TOKEN_PATH,
  type StoredToken,
  callTicketApi,
  clearStoredToken,
  clientStatus,
  json,
  missingConfig,
  readStoredToken,
  unreachable,
} from "./ticketApi";

const LIST_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"];
const LIST_STATUSES = ["OPEN", "IN_PROGRESS", "CLOSED"];

type CreateBody = {
  domain?: string;
  subject?: string;
  description?: string;
  priority?: string;
  customerName?: string;
  customerPhone?: string;
  screenshots?: { name: string; data: string }[];
};

export async function GET(request: NextRequest) {
  const configError = missingConfig();
  if (configError) return configError;

  const phone = request.nextUrl.searchParams.get("phone")?.trim() ?? "";
  const stored = readStoredToken(request);

  // A client token is only issued when a ticket is raised from this browser.
  if (!phone || !stored || stored.phone !== phone) {
    return json(200, { success: true, message: "Tickets loaded.", data: [] });
  }

  const params = request.nextUrl.searchParams;
  const query = new URLSearchParams({ phone });
  const forward = (key: string, valid: (value: string) => boolean) => {
    const value = params.get(key)?.trim() ?? "";
    if (value && valid(value)) query.set(key, value);
  };
  const isNumber = (value: string) => /^\d+$/.test(value);
  const isDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);

  forward("search", (value) => value.length <= 255);
  forward("priority", (value) => LIST_PRIORITIES.includes(value));
  forward("status", (value) => LIST_STATUSES.includes(value));
  forward("fromDate", isDate);
  forward("toDate", isDate);
  forward("page", isNumber);
  forward("pageSize", (value) => isNumber(value) && Number(value) <= 100);

  try {
    const { status, payload } = await callTicketApi(
      `/api/integrations/redirect/tickets?${query.toString()}`,
      { method: "GET", headers: { "X-Client-Token": stored.token } },
    );
    if (status === 401) {
      return clearStoredToken(
        json(200, { success: true, message: "Tickets loaded.", data: [] }),
      );
    }
    return json(clientStatus(status), payload);
  } catch {
    return unreachable();
  }
}

export async function POST(request: NextRequest) {
  const configError = missingConfig();
  if (configError) return configError;

  const body = (await request.json().catch(() => ({}))) as CreateBody;
  const phone = String(body.customerPhone ?? "").trim();

  try {
    const { status, payload } = await callTicketApi(
      "/api/integrations/redirect/tickets",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          domain:
            String(body.domain ?? "").trim() ||
            process.env.TICKET_PROJECT_DOMAIN ||
            request.nextUrl.hostname,
          subject: body.subject,
          description: body.description,
          priority: body.priority,
          customerName: body.customerName,
          customerPhone: phone,
          screenshots: Array.isArray(body.screenshots) ? body.screenshots : [],
        }),
      },
    );

    // The access token is kept in an httpOnly cookie and never sent to the browser.
    const data =
      payload?.data && typeof payload.data === "object"
        ? { ...(payload.data as Record<string, unknown>) }
        : payload?.data;
    const accessToken =
      data && typeof data === "object"
        ? (data as Record<string, unknown>).accessToken
        : undefined;
    if (data && typeof data === "object") {
      delete (data as Record<string, unknown>).accessToken;
    }

    const response = json(clientStatus(status), { ...payload, data });

    if (payload?.success && typeof accessToken === "string" && phone) {
      response.cookies.set(
        TOKEN_COOKIE,
        JSON.stringify({ token: accessToken, phone } satisfies StoredToken),
        {
          httpOnly: true,
          sameSite: "strict",
          secure: process.env.NODE_ENV === "production",
          path: TOKEN_PATH,
          maxAge: TOKEN_MAX_AGE,
        },
      );
    }

    return response;
  } catch {
    return unreachable();
  }
}
