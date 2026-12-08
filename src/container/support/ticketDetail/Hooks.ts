"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import {
  MAX_REPLY_LENGTH,
  REFRESH_DEBOUNCE_MS,
  apiErrorMessage,
  attachmentsSchema,
  defaultReplyValues,
  fileToBase64,
  getTicketClient,
  listFrom,
  normalizeMessage,
  normalizeTicketDetail,
  type ApiPayload,
  type ApiRow,
  type SupportMessage,
  type SupportReplyValues,
  type SupportTicketDetail,
} from "../Hooks";
import {
  addSupportReplyApi,
  getSupportMessagesApi,
  getSupportTicketDetailApi,
} from "../SupportApi";
import { clearSupportTicket, setSupportOpenNumber } from "../SupportReducer";
import { subscribeSupportSignal } from "../supportSignal";

export const useSupportTicketDetail = (ticketNo: string) => {
  const dispatch = useDispatch();

  const [ticket, setTicket] = useState<SupportTicketDetail | null>(null);
  const [ticketLoading, setTicketLoading] = useState(true);
  const [ticketError, setTicketError] = useState("");
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(true);
  const [messagesError, setMessagesError] = useState("");
  const [replySending, setReplySending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Late responses for a previous ticket are dropped.
  const currentTicket = useRef(ticketNo);

  const replySchema: yup.ObjectSchema<SupportReplyValues> = yup.object({
    message: yup
      .string()
      .trim()
      .max(MAX_REPLY_LENGTH, `Message must be ${MAX_REPLY_LENGTH} characters or less`)
      .test(
        "messageOrImage",
        "Enter a message or attach an image",
        (message, ctx) =>
          !!message?.trim() || (ctx.parent.attachments || []).length > 0,
      )
      .default(""),
    attachments: attachmentsSchema(),
  });

  const replyForm = useForm<SupportReplyValues>({
    resolver: yupResolver(replySchema),
    defaultValues: defaultReplyValues,
  });

  const loadTicket = useCallback(async (number: string, silent = false) => {
    if (!silent) {
      setTicketLoading(true);
      setTicketError("");
    }
    try {
      const { phone } = getTicketClient();
      const res = await getSupportTicketDetailApi(number, phone);
      if (currentTicket.current !== number) return;
      const payload = res?.data as ApiPayload | undefined;
      if (res?.status === 200 && payload?.success && payload?.data) {
        setTicket(normalizeTicketDetail(payload.data as ApiRow));
        setTicketError("");
      } else if (!silent) {
        setTicket(null);
        setTicketError(payload?.message || "Unable to load ticket details");
      }
    } catch (error) {
      if (currentTicket.current !== number || silent) return;
      setTicket(null);
      setTicketError(apiErrorMessage(error, "Unable to load ticket details"));
    } finally {
      if (!silent && currentTicket.current === number) setTicketLoading(false);
    }
  }, []);

  const loadMessages = useCallback(async (number: string, silent = false) => {
    if (!silent) {
      setMessagesLoading(true);
      setMessagesError("");
    }
    try {
      const { phone } = getTicketClient();
      const res = await getSupportMessagesApi(number, phone);
      if (currentTicket.current !== number) return;
      const payload = res?.data as ApiPayload | undefined;
      if (res?.status === 200 && payload?.success) {
        setMessages(listFrom(payload).map(normalizeMessage));
        setMessagesError("");
      } else if (!silent) {
        setMessagesError(payload?.message || "Unable to load messages");
      }
    } catch (error) {
      if (currentTicket.current !== number || silent) return;
      setMessagesError(apiErrorMessage(error, "Unable to load messages"));
    } finally {
      if (!silent && currentTicket.current === number) {
        setMessagesLoading(false);
      }
    }
  }, []);

  // Opening the ticket clears its unread badge and joins its live channel.
  useEffect(() => {
    currentTicket.current = ticketNo;
    dispatch(clearSupportTicket(ticketNo));
    dispatch(setSupportOpenNumber(ticketNo));
    loadTicket(ticketNo);
    loadMessages(ticketNo);
    return () => {
      dispatch(setSupportOpenNumber(""));
    };
  }, [ticketNo, dispatch, loadTicket, loadMessages]);

  useEffect(() => {
    const waiting = new Set<string>();
    let timer: ReturnType<typeof setTimeout> | undefined;

    const unsubscribe = subscribeSupportSignal((event) => {
      if (event.number !== currentTicket.current) return;
      (event.refresh || []).forEach((section) => waiting.add(section));
      clearTimeout(timer);
      timer = setTimeout(() => {
        const number = currentTicket.current;
        if (waiting.has("messages")) loadMessages(number, true);
        if (waiting.has("ticket")) loadTicket(number, true);
        waiting.clear();
      }, REFRESH_DEBOUNCE_MS);
    });

    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, [loadMessages, loadTicket]);

  const refresh = async () => {
    setRefreshing(true);
    await Promise.all([loadTicket(ticketNo, true), loadMessages(ticketNo, true)]);
    setRefreshing(false);
  };

  const retryTicket = () => loadTicket(ticketNo);
  const retryMessages = () => loadMessages(ticketNo);

  const onReplySubmit = async (data: SupportReplyValues) => {
    const { phone } = getTicketClient();
    if (!ticketNo || !phone) return;

    setReplySending(true);
    try {
      const screenshots = await Promise.all(
        (data.attachments || []).map(async (file) => ({
          name: file.name,
          data: await fileToBase64(file),
        })),
      );
      const message = data.message.trim();
      const res = await addSupportReplyApi(ticketNo, phone, {
        ...(message ? { message } : {}),
        ...(screenshots.length ? { screenshots } : {}),
      });
      const payload = res?.data as ApiPayload | undefined;

      if ((res?.status === 201 || res?.status === 200) && payload?.success) {
        replyForm.reset(defaultReplyValues);
        if (payload.data && typeof payload.data === "object") {
          setMessages((prev) => {
            const next = normalizeMessage(payload.data as ApiRow, prev.length);
            return prev.some((m) => m.id === next.id) ? prev : [...prev, next];
          });
        }
        loadMessages(ticketNo, true);
        return;
      }
      toast.error(payload?.message || "Failed to send reply");
    } catch (error) {
      toast.error(apiErrorMessage(error, "Failed to send reply"));
    } finally {
      setReplySending(false);
    }
  };

  return {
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
  };
};
