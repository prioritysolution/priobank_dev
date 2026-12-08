import SupportTicketDetailContainer from "@/src/container/support/ticketDetail";

type Props = { params: Promise<{ ticketNo: string }> };

export async function generateMetadata({ params }: Props) {
  const { ticketNo } = await params;
  return {
    title: `${decodeURIComponent(ticketNo)} | Support | PrioBank`,
    description: "Support ticket details and conversation",
  };
}

const SupportTicketPage = async ({ params }: Props) => {
  const { ticketNo } = await params;
  return (
    <SupportTicketDetailContainer
      ticketNo={decodeURIComponent(ticketNo).trim().toUpperCase()}
    />
  );
};

export default SupportTicketPage;
