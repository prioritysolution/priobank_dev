import { NextRequest, NextResponse } from "next/server";
import {
  callTicketApi,
  clientStatus,
  json,
  missingConfig,
  readStoredToken,
  unreachable,
} from "../../tickets/ticketApi";

type AuthBody = {
  socket_id?: string;
  channel_name?: string;
};

export async function POST(request: NextRequest) {
  const configError = missingConfig();
  if (configError) return configError;

  const stored = readStoredToken(request);
  if (!stored) {
    return json(403, {
      success: false,
      message: "You do not have access to this action.",
      data: null,
    });
  }

  const body = (await request.json().catch(() => ({}))) as AuthBody;
  const socketId = String(body.socket_id ?? "").trim();
  const channelName = String(body.channel_name ?? "").trim();
  if (!/^\d+\.\d+$/.test(socketId) || !channelName.startsWith("private-")) {
    return json(422, {
      success: false,
      message: "Invalid channel request.",
      data: null,
    });
  }

  try {
    const { status, payload } = await callTicketApi(
      "/api/integrations/redirect/realtime/auth",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Client-Token": stored.token,
        },
        body: JSON.stringify({
          socket_id: socketId,
          channel_name: channelName,
          phone: stored.phone,
        }),
      },
    );
    // Echo needs the raw { auth } body, not the success envelope.
    return NextResponse.json(payload, { status: clientStatus(status) });
  } catch {
    return unreachable();
  }
}
