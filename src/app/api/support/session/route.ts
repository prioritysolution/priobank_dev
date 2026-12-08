import { clearStoredToken, json } from "../tickets/ticketApi";

export async function DELETE() {
  return clearStoredToken(
    json(200, { success: true, message: "Support session cleared.", data: null }),
  );
}
