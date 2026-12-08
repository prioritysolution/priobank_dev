import {
  doDeleteApiCall,
  doGetApiCall,
  doPostApiCall,
} from "@/src/utils/apiConfig";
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

export type AddSupportReplyBody = {
  message?: string;
  screenshots?: { name: string; data: string }[];
};

export const getSupportMessagesApi = async (ticketNo: string, phone: string) => {
  return await doGetApiCall({
    url: endPoints.supportTicketMessages(ticketNo, phone),
  });
};

export const addSupportReplyApi = async (
  ticketNo: string,
  phone: string,
  body: AddSupportReplyBody,
) => {
  return await doPostApiCall({
    url: endPoints.supportTicketMessages(ticketNo, phone),
    bodyData: body,
  });
};

export const getSupportRealtimeApi = async (phone: string, number = "") => {
  const params = new URLSearchParams({ phone });
  if (number) params.set("number", number);
  return await doGetApiCall({
    url: endPoints.getSupportRealtime(params.toString()),
  });
};

export const authSupportRealtimeApi = async (
  socketId: string,
  channelName: string,
) => {
  return await doPostApiCall({
    url: endPoints.supportRealtimeAuth,
    bodyData: { socket_id: socketId, channel_name: channelName },
  });
};

export const clearSupportSessionApi = async () => {
  return await doDeleteApiCall({ url: endPoints.supportSession });
};
