import { NextRequest } from "next/server";
import {
  callTicketApi,
  clearStoredToken,
  clientStatus,
  json,
  missingConfig,
  readStoredToken,
  unreachable,
} from "../ticketApi";

const TICKET_NUMBER = /^TKT-\d{6}$/;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ number: string }> },
) {
  const configError = missingConfig();
  if (configError) return configError;

  const { number } = await params;
  const ticketNo = decodeURIComponent(number ?? "").trim().toUpperCase();
  const phone = request.nextUrl.searchParams.get("phone")?.trim() ?? "";

  if (!TICKET_NUMBER.test(ticketNo)) {
    return json(422, {
      success: false,
      message: "Invalid ticket number.",
      data: null,
    });
  }

  const stored = readStoredToken(request);
  if (!phone || !stored || stored.phone !== phone) {
    return json(403, {
      success: false,
      message:
        "Your ticket access has expired. Raise a new ticket to view details.",
      data: null,
    });
  }

  try {
    const { status, payload } = await callTicketApi(
      `/api/integrations/redirect/tickets/${encodeURIComponent(ticketNo)}?phone=${encodeURIComponent(phone)}`,
      { method: "GET", headers: { "X-Client-Token": stored.token } },
    );
    const response = json(clientStatus(status), payload);
    return status === 401 ? clearStoredToken(response) : response;
  } catch {
    return unreachable();
  }
}
