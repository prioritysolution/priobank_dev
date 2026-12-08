"use client";

import Navbar from "@/src/components/navbar";
import { useSupportRealtime } from "@/src/container/support/RealtimeHooks";
import { useNavbar } from "./Hooks";

const NavbarContainer = () => {
  const { handleLogout } = useNavbar();
  const {
    supportUnreadCount,
    supportNotices,
    openSupportNotice,
    markAllSupportNoticesRead,
  } = useSupportRealtime();

  return (
    <Navbar
      onLogout={handleLogout}
      supportUnreadCount={supportUnreadCount}
      supportNotices={supportNotices}
      onOpenSupportNotice={openSupportNotice}
      onMarkAllSupportRead={markAllSupportNoticesRead}
    />
  );
};
export default NavbarContainer;
