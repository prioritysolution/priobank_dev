"use client";

import Footer from "@/src/components/footer";
import NavbarContainer from "@/src/container/navbar";
import SidebarContainer from "@/src/container/sidebar";
import { useModalOpen } from "@/src/utils/ContextProvider";
import React, { useCallback, useEffect } from "react";
import useAutoLogout from "@/src/utils/useAutoLogout";
import { useRouter } from "next/navigation";
import getCookieData from "@/src/utils/getCookieData";
import { cn } from "@/src/lib/utils";

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const { SessionTimeoutModal } = useAutoLogout();
  const { modalOpen, handleClose } = useModalOpen();
  const router = useRouter();
  const token = getCookieData<string>("PrioBankToken");

  useEffect(() => {
    if (!token) router.push("/login");
  }, [token, router]);

  useEffect(() => {
    const handleWheel = (event: globalThis.WheelEvent) => {
      const target = event.target as HTMLInputElement;
      if (target && target.tagName === "INPUT" && target.type === "number") {
        event.preventDefault();
      }
    };
    document.addEventListener("wheel", handleWheel, { passive: false });
    return () => document.removeEventListener("wheel", handleWheel);
  }, []);

  // Lock document scroll — only main content scrolls
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    return () => {
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
    };
  }, []);

  const handleResize = useCallback(() => {
    if (window.innerWidth >= 1024) handleClose();
  }, [handleClose]);

  useEffect(() => {
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [handleResize]);

  return (
    <div className="flex h-full w-full overflow-hidden bg-gray-100">
      <SessionTimeoutModal />

      {/* Mobile backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-20 bg-black/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden",
          modalOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0",
        )}
        onClick={handleClose}
        aria-hidden={!modalOpen}
      />

      {/* Sidebar — full height; drawer on mobile, in-flow on desktop */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 flex w-64 shrink-0 flex-col",
          "transform transition-transform duration-300 ease-in-out",
          "lg:relative lg:translate-x-0",
          modalOpen
            ? "translate-x-0 shadow-2xl"
            : "-translate-x-full lg:translate-x-0",
        )}
      >
        <SidebarContainer />
      </aside>

      {/* Right column: navbar + scroll content + footer */}
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <NavbarContainer />

        <main className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto bg-gray-100">
          <div className="h-full min-h-0 w-full p-2 sm:p-3 lg:p-4">
            {children}
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default DashboardLayout;
