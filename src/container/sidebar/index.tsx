"use client";

import getCookieData from "@/src/utils/getCookieData";
import { FC, useEffect, useRef } from "react";
import { useSidebar } from "./Hooks";
import Sidebar from "@/src/components/sidebar";

interface SidebarContainerProps {}

const SidebarContainer: FC<SidebarContainerProps> = ({}) => {
  const token = getCookieData("PrioBankToken");

  const { loading, getSidebarApiCall } = useSidebar();
  // const { loading, getSidebarApiCall, handleLogout } = useSidebar();
  const fetchedTokenRef = useRef<string | null>(null);

  useEffect(() => {
    if (token && fetchedTokenRef.current !== token) {
      fetchedTokenRef.current = token as string;
      getSidebarApiCall();
    }
  }, [token]);

  return <Sidebar loading={loading} />;
};
export default SidebarContainer;
