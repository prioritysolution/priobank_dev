"use client";

import { useEffect, useState } from "react";
import getCookieData from "@/src/utils/getCookieData";

export const readIsAdmin = () =>
  Number(getCookieData<number | string | null>("PrioBankIsAdmin")) === 1;

/** `Is_Admin === 1` for the logged-in user. Read after mount so SSR and first client render match. */
export const useIsAdmin = () => {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    setIsAdmin(readIsAdmin());
  }, []);

  return isAdmin;
};
