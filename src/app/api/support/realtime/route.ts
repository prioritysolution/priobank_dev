import { NextRequest } from "next/server";
import {
  callTicketApi,
  clearStoredToken,
  clientStatus,
  json,
  missingConfig,
  readStoredToken,
  unreachable,
} from "../tickets/ticketApi";

const TICKET_NUMBER = /^TKT-\d{6}$/;

export async function GET(request: NextRequest) {
  const configError = missingConfig();
  if (configError) return configError;

  const phone = request.nextUrl.searchParams.get("phone")?.trim() ?? "";
  const number =
    request.nextUrl.searchParams.get("number")?.trim().toUpperCase() ?? "";
  const stored = readStoredToken(request);

  // No ticket raised from this browser yet, so there is nothing to listen to.
  if (!phone || !stored || stored.phone !== phone) {
    return json(200, { success: true, message: "Realtime idle.", data: null });
  }

  const query = new URLSearchParams({ phone });
  if (TICKET_NUMBER.test(number)) query.set("number", number);

  try {
    const { status, payload } = await callTicketApi(
      `/api/integrations/redirect/realtime?${query.toString()}`,
      { method: "GET", headers: { "X-Client-Token": stored.token } },
    );
    if (status === 401) {
      return clearStoredToken(
        json(200, { success: true, message: "Realtime idle.", data: null }),
      );
    }
    return json(clientStatus(status), payload);
  } catch {
    return unreachable();
  }
}
