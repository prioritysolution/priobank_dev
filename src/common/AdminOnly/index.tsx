"use client";

import type { ReactNode } from "react";
import { useIsAdmin } from "@/src/hooks/use-is-admin";

/** Renders children only for admin users (Is_Admin === 1). */
const AdminOnly = ({ children }: { children: ReactNode }) => {
  const isAdmin = useIsAdmin();
  return isAdmin ? <>{children}</> : null;
};

export default AdminOnly;
