"use client";

import SupportTicketDetailComponent from "@/src/components/support/ticketDetail";
import { useSupportTicketDetail } from "./Hooks";

const SupportTicketDetailContainer = ({ ticketNo }: { ticketNo: string }) => {
  const {
    ticket,
    ticketLoading,
    ticketError,
    retryTicket,
    messages,
    messagesLoading,
    messagesError,
    retryMessages,
    refresh,
    refreshing,
    replyForm,
    replySending,
    onReplySubmit,
  } = useSupportTicketDetail(ticketNo);

  return (
    <SupportTicketDetailComponent
      ticketNo={ticketNo}
      ticket={ticket}
      ticketLoading={ticketLoading}
      ticketError={ticketError}
      onRetryTicket={retryTicket}
      messages={messages}
      messagesLoading={messagesLoading}
      messagesError={messagesError}
      onRetryMessages={retryMessages}
      onRefresh={refresh}
      refreshing={refreshing}
      replyForm={replyForm}
      replySending={replySending}
      onReplySubmit={onReplySubmit}
    />
  );
};

export default SupportTicketDetailContainer;
