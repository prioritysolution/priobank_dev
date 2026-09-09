"use client";

import getCookieData from "@/src/utils/getCookieData";
import { FC, useEffect } from "react";
import { useSidebar } from "./Hooks";
import Sidebar from "@/src/components/sidebar";

interface SidebarContainerProps {}

const SidebarContainer: FC<SidebarContainerProps> = ({}) => {
  const token = getCookieData("PrioBankToken");

  const { loading, getSidebarApiCall } = useSidebar();
  // const { loading, getSidebarApiCall, handleLogout } = useSidebar();

  useEffect(() => {
    if (token) {
      getSidebarApiCall();
    }
  }, [token]);

  return <Sidebar loading={loading} />;
};
export default SidebarContainer;
