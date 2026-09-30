"use client";

import { ConfigProvider } from "antd";

const PORTAL_FONT = "var(--font-open-sans), ui-sans-serif, system-ui, sans-serif";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ConfigProvider theme={{ token: { fontFamily: PORTAL_FONT } }}>
      {children}
    </ConfigProvider>
  );
}
