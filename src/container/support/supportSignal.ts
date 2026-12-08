export type SupportSignal = {
  type?: string;
  sound?: boolean;
  notificationId?: string | null;
  ticketId?: string | number;
  number?: string;
  title?: string;
  body?: string;
  hasImages?: boolean;
  refresh?: string[];
};

type Listener = (event: SupportSignal) => void;

const listeners = new Set<Listener>();

export const subscribeSupportSignal = (listener: Listener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const emitSupportSignal = (event: SupportSignal) => {
  listeners.forEach((listener) => listener(event));
};
