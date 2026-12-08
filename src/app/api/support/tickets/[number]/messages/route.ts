import { NextRequest } from "next/server";
import {
  callTicketApi,
  clearStoredToken,
  clientStatus,
  json,
  missingConfig,
  readStoredToken,
  unreachable,
} from "../../ticketApi";

const TICKET_NUMBER = /^TKT-\d{6}$/;

type ReplyBody = {
  message?: string;
  screenshots?: { name: string; data: string }[];
};

const resolve = async (
  request: NextRequest,
  params: Promise<{ number: string }>,
) => {
  const { number } = await params;
  const ticketNo = decodeURIComponent(number ?? "").trim().toUpperCase();
  const phone = request.nextUrl.searchParams.get("phone")?.trim() ?? "";

  if (!TICKET_NUMBER.test(ticketNo)) {
    return {
      error: json(422, {
        success: false,
        message: "Invalid ticket number.",
        data: null,
      }),
    };
  }

  const stored = readStoredToken(request);
  if (!phone || !stored || stored.phone !== phone) {
    return {
      error: json(403, {
        success: false,
        message:
          "Your ticket access has expired. Raise a new ticket to view details.",
        data: null,
      }),
    };
  }

  return {
    error: null,
    path: `/api/integrations/redirect/tickets/${encodeURIComponent(ticketNo)}/messages?phone=${encodeURIComponent(phone)}`,
    token: stored.token,
  };
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ number: string }> },
) {
  const configError = missingConfig();
  if (configError) return configError;

  const target = await resolve(request, params);
  if (target.error) return target.error;

  try {
    const { status, payload } = await callTicketApi(target.path, {
      method: "GET",
      headers: { "X-Client-Token": target.token },
    });
    const response = json(clientStatus(status), payload);
    return status === 401 ? clearStoredToken(response) : response;
  } catch {
    return unreachable();
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ number: string }> },
) {
  const configError = missingConfig();
  if (configError) return configError;

  const target = await resolve(request, params);
  if (target.error) return target.error;

  const body = (await request.json().catch(() => ({}))) as ReplyBody;
  const message = String(body.message ?? "").trim();
  const screenshots = Array.isArray(body.screenshots) ? body.screenshots : [];

  try {
    const { status, payload } = await callTicketApi(target.path, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Client-Token": target.token,
      },
      body: JSON.stringify({
        ...(message ? { message } : {}),
        ...(screenshots.length ? { screenshots } : {}),
      }),
    });
    const response = json(clientStatus(status), payload);
    return status === 401 ? clearStoredToken(response) : response;
  } catch {
    return unreachable();
  }
}
