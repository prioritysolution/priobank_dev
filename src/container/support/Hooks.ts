"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import toast from "react-hot-toast";
import axios from "axios";
import Cookies from "js-cookie";
import { format } from "date-fns";
import {
  addSupportTicketApi,
  getSupportTicketDetailApi,
  getSupportTicketsApi,
} from "./SupportApi";

export const SUPPORT_PRIORITIES = ["Low", "Medium", "High", "Urgent"] as const;
export const SUPPORT_STATUSES = ["Open", "In Progress", "Closed"] as const;
export const SUPPORT_PAGE_SIZE = 10;

export type SupportFilterValues = {
  search: string;
  priority: string;
  status: string;
  fromDate: Date | null;
  toDate: Date | null;
};

const defaultFilters: SupportFilterValues = {
  search: "",
  priority: "",
  status: "",
  fromDate: null,
  toDate: null,
};

const ymd = (value: Date | null) => (value ? format(value, "yyyy-MM-dd") : "");

const hasFilters = (filters: SupportFilterValues) =>
  !!(
    filters.search.trim() ||
    filters.priority ||
    filters.status ||
    filters.fromDate ||
    filters.toDate
  );
export type SupportPriority = (typeof SUPPORT_PRIORITIES)[number];

// Limits mirror the ticket API: up to 4 PNG/JPG/WEBP/GIF images, 1.5 MB each.
export const MAX_ATTACHMENTS = 4;
export const MAX_ATTACHMENT_SIZE_MB = 1.5;
export const ATTACHMENT_ACCEPT = "image/png,image/jpeg,image/webp,image/gif";

const ALLOWED_EXTENSIONS = ["jpg", "jpeg", "png", "gif", "webp"];

export type SupportTicket = {
  id: string;
  ticketNo: string;
  subject: string;
  issue: string;
  priority: string;
  status: string;
  createdOn: string;
  createdBy: string;
  attachmentCount: number;
};

export type SupportTicketDetail = {
  ticketNo: string;
  subject: string;
  description: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  priority: string;
  status: string;
  remark: string;
  screenshots: { name: string; url: string }[];
  createdAt: string;
  updatedAt: string;
};

export type SupportFormValues = {
  subject: string;
  issue: string;
  priority: string;
  attachments: File[];
};

const defaultValues: SupportFormValues = {
  subject: "",
  issue: "",
  priority: "",
  attachments: [],
};

const fileExtension = (name: string) =>
  name.includes(".") ? name.split(".").pop()!.toLowerCase() : "";

type ApiRow = Record<string, unknown>;

type ApiPayload = {
  success?: boolean;
  message?: string;
  details?: unknown;
  Data?: unknown;
  data?: unknown;
};

const apiErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiPayload | undefined;
    const text = data?.details ?? data?.message;
    if (typeof text === "string" && text.trim()) return text;
  }
  return fallback;
};

const toTitle = (value: string) =>
  value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

// Login stores missing values as the literal strings "null" / "undefined".
const cookieText = (key: string) => {
  const value = String(Cookies.get(key) ?? "").trim();
  return value === "null" || value === "undefined" ? "" : value;
};

// The ticket API maps a client only by phone number: tickets are raised and listed
// under the signed-in user's phone, falling back to the organisation contact.
const getTicketClient = () => {
  // Read raw: getCookieData would turn "0331234567" into a number and drop the leading 0.
  const phone = (cookieText("PrioBankUserPhone") || cookieText("PriOrgCont"))
    .split(/[,/;|]/)[0]
    .replace(/\s+/g, "")
    .slice(0, 30);
  const userName = cookieText("PrioBankUserName");
  const branchName = cookieText("PriBrName");
  const name = [userName, branchName ? `(${branchName})` : ""]
    .filter(Boolean)
    .join(" ")
    .slice(0, 150);
  return { phone, name: name || "Customer" };
};

const getTicketDomain = () =>
  process.env.NEXT_PUBLIC_TICKET_PROJECT_DOMAIN ||
  (typeof window !== "undefined" ? window.location.hostname : "");

const fileToBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

const pick = (row: ApiRow, keys: string[]): unknown => {
  for (const key of keys) {
    const value = row?.[key];
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      return value;
    }
  }
  return "";
};

const normalizeTicket = (row: ApiRow, index: number): SupportTicket => {
  const attachments = pick(row, [
    "screenshots",
    "Attachments",
    "attachments",
    "Files",
  ]);
  const attachmentCount = Array.isArray(attachments)
    ? attachments.length
    : Number(pick(row, ["Attachment_Count", "attachment_count", "File_Count"])) ||
      0;
  const id = pick(row, ["number", "Ticket_Id", "ticket_id", "Id", "id"]);

  return {
    id: String(id || index),
    ticketNo: String(
      pick(row, ["number", "Ticket_No", "ticket_no", "Ticket_Code"]) || id || "—",
    ),
    subject: String(pick(row, ["subject", "Subject"]) || "—"),
    issue: String(pick(row, ["description", "Issue", "issue", "Description"]) || ""),
    priority: toTitle(String(pick(row, ["priority", "Priority"]) || "—")),
    status: toTitle(
      String(pick(row, ["status", "Status", "Ticket_Status"]) || "Open"),
    ),
    createdOn: String(
      pick(row, [
        "createdAt",
        "updatedAt",
        "Created_On",
        "created_on",
        "Created_Date",
        "Ticket_Date",
      ]) || "",
    ),
    createdBy: String(
      pick(row, ["customerName", "Created_By_Name", "Created_By", "User_Name"]) ||
        "",
    ),
    attachmentCount,
  };
};

const normalizeTicketDetail = (row: ApiRow): SupportTicketDetail => {
  const text = (key: string) => {
    const value = row?.[key];
    return value === undefined || value === null ? "" : String(value);
  };
  const screenshots = Array.isArray(row?.screenshots)
    ? (row.screenshots as ApiRow[])
        .map((s) => ({ name: String(s?.name ?? ""), url: String(s?.url ?? "") }))
        .filter((s) => s.url)
    : [];

  return {
    ticketNo: text("number"),
    subject: text("subject"),
    description: text("description"),
    customerName: text("customerName"),
    customerPhone: text("customerPhone"),
    customerEmail: text("customerEmail"),
    priority: toTitle(text("priority")),
    status: toTitle(text("status")),
    remark: text("remark"),
    screenshots,
    createdAt: text("createdAt"),
    updatedAt: text("updatedAt"),
  };
};

export const useSupport = () => {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [openSuccessMessage, setOpenSuccessMessage] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [viewOpen, setViewOpen] = useState(false);
  const [viewTicketNo, setViewTicketNo] = useState("");
  const [viewTicket, setViewTicket] = useState<SupportTicketDetail | null>(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [viewError, setViewError] = useState("");

  const formSchema: yup.ObjectSchema<SupportFormValues> = yup.object({
    subject: yup
      .string()
      .trim()
      .required("Subject is required")
      .max(150, "Subject must be 150 characters or less"),
    issue: yup
      .string()
      .trim()
      .required("Please describe the issue")
      .max(2000, "Issue must be 2000 characters or less"),
    priority: yup
      .string()
      .required("Priority is required")
      .oneOf([...SUPPORT_PRIORITIES], "Select a valid priority"),
    attachments: yup
      .array()
      .of(yup.mixed<File>().required())
      .max(MAX_ATTACHMENTS, `You can attach up to ${MAX_ATTACHMENTS} files`)
      .test(
        "fileSize",
        `Each file must be ${MAX_ATTACHMENT_SIZE_MB} MB or smaller`,
        (files) =>
          (files || []).every(
            (file) => file.size <= MAX_ATTACHMENT_SIZE_MB * 1024 * 1024,
          ),
      )
      .test(
        "fileType",
        "Only PNG, JPG, WEBP or GIF images are allowed",
        (files) =>
          (files || []).every((file) =>
            ALLOWED_EXTENSIONS.includes(fileExtension(file.name)),
          ),
      )
      .default([]),
  });

  const form = useForm<SupportFormValues>({
    resolver: yupResolver(formSchema),
    defaultValues,
  });

  const filterSchema: yup.ObjectSchema<SupportFilterValues> = yup.object({
    search: yup.string().default(""),
    priority: yup.string().default(""),
    status: yup.string().default(""),
    fromDate: yup.date().nullable().default(null),
    toDate: yup
      .date()
      .nullable()
      .default(null)
      .test(
        "afterFrom",
        "To Date cannot be before From Date",
        (toDate, ctx) =>
          !toDate || !ctx.parent.fromDate || ymd(toDate) >= ymd(ctx.parent.fromDate),
      ),
  });

  const filterForm = useForm<SupportFilterValues>({
    resolver: yupResolver(filterSchema),
    defaultValues: defaultFilters,
  });

  const [appliedFilters, setAppliedFilters] =
    useState<SupportFilterValues>(defaultFilters);

  const isFiltered = hasFilters(appliedFilters);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalTickets, setTotalTickets] = useState(0);
  const [allTicketsTotal, setAllTicketsTotal] = useState(0);
  const totalPages = Math.max(1, Math.ceil(totalTickets / SUPPORT_PAGE_SIZE));
  const pageStartIndex = (currentPage - 1) * SUPPORT_PAGE_SIZE;
  const latestRequest = useRef(0);

  // Filtering and paging are done by the ticket API; each call returns one page.
  const loadTickets = useCallback(
    async (filters: SupportFilterValues = defaultFilters, page = 1) => {
      const requestId = ++latestRequest.current;
      setListLoading(true);
      setListError("");
      try {
        const { phone } = getTicketClient();
        if (!phone) {
          setTickets([]);
          setTotalTickets(0);
          return;
        }
        const res = await getSupportTicketsApi({
          phone,
          search: filters.search,
          priority: filters.priority.toUpperCase(),
          status: filters.status.toUpperCase().replace(/\s+/g, "_"),
          fromDate: ymd(filters.fromDate),
          toDate: ymd(filters.toDate),
          page,
          pageSize: SUPPORT_PAGE_SIZE,
        });
        if (requestId !== latestRequest.current) return;

        const payload = res?.data as ApiPayload | undefined;
        if (res?.status !== 200 || !payload?.success) {
          setTickets([]);
          setTotalTickets(0);
          setListError(payload?.message || "Unable to load support tickets");
          return;
        }

        const data = payload?.data ?? payload?.details ?? payload?.Data;
        const list = data as { items?: unknown; total?: unknown } | undefined;
        const items = (
          Array.isArray(data) ? data : Array.isArray(list?.items) ? list.items : []
        ) as ApiRow[];
        const total = Number(list?.total);
        const count = Number.isFinite(total) ? total : items.length;

        setTickets(items.map(normalizeTicket));
        setTotalTickets(count);
        setCurrentPage(page);
        if (!hasFilters(filters)) setAllTicketsTotal(count);
      } catch (error) {
        if (requestId !== latestRequest.current) return;
        setTickets([]);
        setTotalTickets(0);
        setListError(apiErrorMessage(error, "Unable to load support tickets"));
      } finally {
        if (requestId === latestRequest.current) setListLoading(false);
      }
    },
    [],
  );

  const reloadTickets = () => loadTickets(appliedFilters, currentPage);

  const onPageChange = (next: number) => {
    const page = Math.min(Math.max(next, 1), totalPages);
    if (page !== currentPage) loadTickets(appliedFilters, page);
  };

  const onFilterSearch = (values: SupportFilterValues) => {
    const filters = { ...defaultFilters, ...values };
    setAppliedFilters(filters);
    loadTickets(filters, 1);
  };

  const onFilterReset = () => {
    filterForm.reset(defaultFilters);
    setAppliedFilters(defaultFilters);
    loadTickets(defaultFilters, 1);
  };

  // React Strict Mode mounts effects twice in development; load the list once.
  const initialLoadDone = useRef(false);
  useEffect(() => {
    if (initialLoadDone.current) return;
    initialLoadDone.current = true;
    loadTickets();
  }, [loadTickets]);

  const resetForm = () => {
    form.reset(defaultValues);
  };

  const loadTicketDetail = async (ticketNo: string) => {
    setViewLoading(true);
    setViewError("");
    setViewTicket(null);
    try {
      const { phone } = getTicketClient();
      const res = await getSupportTicketDetailApi(ticketNo, phone);
      const payload = res?.data as ApiPayload | undefined;
      if (res?.status === 200 && payload?.success && payload?.data) {
        setViewTicket(normalizeTicketDetail(payload.data as ApiRow));
      } else {
        setViewError(payload?.message || "Unable to load ticket details");
      }
    } catch (error) {
      setViewError(apiErrorMessage(error, "Unable to load ticket details"));
    } finally {
      setViewLoading(false);
    }
  };

  const openViewDialog = (ticketNo: string) => {
    setViewTicketNo(ticketNo);
    setViewOpen(true);
    loadTicketDetail(ticketNo);
  };

  const closeViewDialog = () => {
    setViewOpen(false);
  };

  const retryViewDialog = () => {
    if (viewTicketNo) loadTicketDetail(viewTicketNo);
  };

  const openAddDialog = () => {
    resetForm();
    setDialogOpen(true);
  };

  const closeAddDialog = () => {
    setDialogOpen(false);
    resetForm();
  };

  const onSubmit = async (data: SupportFormValues) => {
    const { phone, name } = getTicketClient();
    if (!phone) {
      toast.error(
        "Organisation contact number is missing. Please sign in again.",
      );
      return;
    }

    setSubmitting(true);
    try {
      const screenshots = await Promise.all(
        (data.attachments || []).map(async (file) => ({
          name: file.name,
          data: await fileToBase64(file),
        })),
      );

      const res = await addSupportTicketApi({
        domain: getTicketDomain(),
        subject: data.subject.trim(),
        description: data.issue.trim(),
        priority: data.priority.toUpperCase(),
        customerName: name,
        customerPhone: phone,
        screenshots,
      });
      const responseData = res?.data as ApiPayload | undefined;
      const detailsText =
        typeof responseData?.message === "string" ? responseData.message : "";

      if ((res?.status === 201 || res?.status === 200) && responseData?.success) {
        const created = (responseData?.data ?? {}) as ApiRow;
        const ticketNo = created?.number;
        setSuccessMessage(
          `Support ticket raised successfully${ticketNo ? `. Ticket No. is ${ticketNo}` : ""}`,
        );
        setOpenSuccessMessage(true);
        setDialogOpen(false);
        resetForm();
        // Clear filters so the newly raised ticket is visible at the top.
        filterForm.reset(defaultFilters);
        setAppliedFilters(defaultFilters);
        await loadTickets(defaultFilters, 1);
        return;
      }

      toast.error(detailsText || "Failed to raise support ticket");
    } catch (error) {
      toast.error(apiErrorMessage(error, "Something went wrong"));
    } finally {
      setSubmitting(false);
    }
  };

  return {
    form,
    tickets,
    listLoading,
    listError,
    reloadTickets,
    submitting,
    dialogOpen,
    openAddDialog,
    closeAddDialog,
    resetForm,
    onSubmit,
    openSuccessMessage,
    setOpenSuccessMessage,
    successMessage,
    viewOpen,
    viewTicketNo,
    viewTicket,
    viewLoading,
    viewError,
    openViewDialog,
    closeViewDialog,
    retryViewDialog,
    filterForm,
    isFiltered,
    onFilterSearch,
    onFilterReset,
    totalTickets,
    allTicketsTotal,
    currentPage,
    totalPages,
    pageStartIndex,
    onPageChange,
  };
};
