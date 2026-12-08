import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export const MAX_SUPPORT_NOTICES = 20;

export type SupportNotice = {
  id: string;
  number: string;
  title: string;
  body: string;
  at: number;
  unread: boolean;
};

type SupportNotifyState = {
  hydrated: boolean;
  unread: string[];
  notices: SupportNotice[];
  openNumber: string;
  sessionVersion: number;
};

export const initialState: SupportNotifyState = {
  hydrated: false,
  unread: [],
  notices: [],
  openNumber: "",
  sessionVersion: 0,
};

const SupportNotifySlice = createSlice({
  name: "supportNotify",
  initialState,
  reducers: {
    hydrateSupportNotices: (
      state,
      action: PayloadAction<{ unread: string[]; notices: SupportNotice[] }>,
    ) => {
      state.unread = action.payload.unread;
      state.notices = action.payload.notices.slice(0, MAX_SUPPORT_NOTICES);
      state.hydrated = true;
    },
    addSupportNotice: (state, action: PayloadAction<SupportNotice>) => {
      const row = action.payload;
      if (row.number && !state.unread.includes(row.number)) {
        state.unread.push(row.number);
      }
      state.notices = [
        row,
        ...state.notices.filter((item) => item.id !== row.id),
      ].slice(0, MAX_SUPPORT_NOTICES);
    },
    clearSupportTicket: (state, action: PayloadAction<string>) => {
      const number = action.payload;
      if (!number) return;
      state.unread = state.unread.filter((item) => item !== number);
      state.notices = state.notices.filter((item) => item.number !== number);
    },
    markAllSupportRead: (state) => {
      state.unread = [];
      state.notices = state.notices.map((item) => ({ ...item, unread: false }));
    },
    setSupportOpenNumber: (state, action: PayloadAction<string>) => {
      state.openNumber = action.payload;
    },
    bumpSupportSession: (state) => {
      state.sessionVersion += 1;
    },
  },
});

export const {
  hydrateSupportNotices,
  addSupportNotice,
  clearSupportTicket,
  markAllSupportRead,
  setSupportOpenNumber,
  bumpSupportSession,
} = SupportNotifySlice.actions;
export default SupportNotifySlice.reducer;
