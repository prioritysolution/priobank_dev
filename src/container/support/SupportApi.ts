import { doGetApiCall, doPostApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export type AddSupportTicketBody = {
  domain: string;
  subject: string;
  description: string;
  priority: string;
  customerName: string;
  customerPhone: string;
  screenshots: { name: string; data: string }[];
};

export type SupportTicketListQuery = {
  phone: string;
  search?: string;
  priority?: string; // LOW | MEDIUM | HIGH | URGENT
  status?: string; // OPEN | IN_PROGRESS | CLOSED
  fromDate?: string; // yyyy-MM-dd
  toDate?: string; // yyyy-MM-dd
  page: number;
  pageSize: number;
};

export const getSupportTicketsApi = async (query: SupportTicketListQuery) => {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && String(value).trim() !== "") {
      params.set(key, String(value).trim());
    }
  });
  return await doGetApiCall({
    url: endPoints.getSupportTickets(params.toString()),
  });
};

export const getSupportTicketDetailApi = async (
  ticketNo: string,
  phone: string,
) => {
  return await doGetApiCall({
    url: endPoints.getSupportTicketDetail(ticketNo, phone),
  });
};

export const addSupportTicketApi = async (body: AddSupportTicketBody) => {
  return await doPostApiCall({
    url: endPoints.addSupportTicket,
    bodyData: body,
  });
};
