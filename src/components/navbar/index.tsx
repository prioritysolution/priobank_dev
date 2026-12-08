"use client";

import {
  MdCall,
  MdOutlineArrowForwardIos,
  MdMenu,
  MdPerson,
  MdLogout,
  MdSupportAgent,
} from "react-icons/md";
import { Button } from "@/src/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/src/components/ui/tooltip";
import { Skeleton } from "@/src/components/ui/skeleton";
import { useModalOpen } from "@/src/utils/ContextProvider";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import getCookieData from "@/src/utils/getCookieData";
import { useRouter } from "next/navigation";
import { cn } from "@/src/lib/utils";
import type { SupportNotice } from "@/src/container/support/SupportReducer";
import SupportBell, { CountBadge } from "./SupportBell";

interface SidebarState {
  notification: string;
}

interface RootState {
  sidebar: SidebarState;
}

type NavbarProps = {
  onLogout?: () => void;
  supportUnreadCount?: number;
  supportNotices?: SupportNotice[];
  onOpenSupportNotice?: (number: string) => void;
  onMarkAllSupportRead?: () => void;
};

const Navbar = ({
  onLogout,
  supportUnreadCount = 0,
  supportNotices = [],
  onOpenSupportNotice = () => {},
  onMarkAllSupportRead = () => {},
}: NavbarProps) => {
  const { handleToggle } = useModalOpen();
  const router = useRouter();
  const [orgName, setOrgName] = useState<string | null>(null);
  const [orgBankName, setOrgBankName] = useState<string | null>(null);

  const notification: string = useSelector(
    (state: RootState) => state?.sidebar?.notification,
  );

  useEffect(() => {
    if (typeof window !== undefined) {
      setOrgName(getCookieData<string | null>("PrioBankUserName"));
      setOrgBankName(getCookieData<string | null>("PriOrgName"));
    }
  }, []);

  return (
    <header className="flex h-16 w-full shrink-0 items-center gap-3 bg-[#00264D] px-3 shadow-md sm:px-5">
      {/* Hamburger — mobile / tablet */}
      <button
        type="button"
        onClick={handleToggle}
        className="shrink-0 rounded-lg p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
        aria-label="Toggle sidebar"
      >
        <MdMenu className="text-2xl" />
      </button>

      <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden">
          <span className="hidden shrink-0 text-[10px] font-medium text-white/60 sm:inline sm:text-xs">
            Organisation:
          </span>
          {orgBankName ? (
            <span className="truncate text-xs font-semibold text-white sm:text-sm">
              {orgBankName}
            </span>
          ) : (
            <Skeleton className="h-4 w-28 rounded bg-white/15" />
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => router.push("/support")}
                  data-support-icon
                  data-count={supportUnreadCount}
                  aria-label={
                    supportUnreadCount > 0
                      ? `Support, ${supportUnreadCount} new`
                      : "Support"
                  }
                  className={cn(
                    "relative rounded-lg p-2 text-white/75 transition-colors hover:bg-white/10 hover:text-white",
                    supportUnreadCount > 0 && "has-news",
                  )}
                >
                  <MdSupportAgent className="text-xl" />
                  <CountBadge count={supportUnreadCount} />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" sideOffset={5}>
                Support
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <SupportBell
            count={supportUnreadCount}
            notices={supportNotices}
            notification={notification}
            onOpenNotice={onOpenSupportNotice}
            onMarkAllRead={onMarkAllSupportRead}
          />

          <button
            type="button"
            className="hidden rounded-lg p-2 text-white/75 transition-colors hover:bg-white/10 hover:text-white sm:flex"
            aria-label="Call"
          >
            <MdCall className="text-xl" />
          </button>

          <div className="mx-1 hidden h-6 w-px shrink-0 bg-white/20 sm:block" />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="group flex h-auto items-center gap-2 rounded-full px-2 py-1.5 text-white transition-all hover:bg-white/10 data-[state=open]:bg-white data-[state=open]:text-slate-900"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-linear-to-br from-blue-400 to-indigo-600 text-sm font-bold text-white shadow-md">
                  {orgName?.charAt(0) || "A"}
                </div>
                <span className="hidden max-w-[100px] truncate text-sm font-medium md:block">
                  {orgName || "User"}
                </span>
                <MdOutlineArrowForwardIos className="hidden rotate-90 text-[10px] text-white/40 group-data-[state=open]:-rotate-90 md:block" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="end"
              className="mt-2 w-52 rounded-xl border border-gray-200 p-1 shadow-xl"
            >
              <div className="px-3 py-2">
                <p className="text-xs font-normal text-gray-400">Signed in as</p>
                <p className="truncate text-sm font-semibold text-gray-800">
                  {orgName}
                </p>
                {orgBankName && (
                  <p className="truncate text-[11px] text-gray-500">
                    {orgBankName}
                  </p>
                )}
              </div>
              <DropdownMenuSeparator className="my-1" />
              <DropdownMenuItem
                onClick={() => router.push("/profile")}
                className="cursor-pointer rounded-lg px-3 py-2.5 text-sm"
              >
                <MdPerson className="mr-2 text-base" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={onLogout}
                className="cursor-pointer rounded-lg px-3 py-2.5 text-sm text-red-600 focus:bg-red-50 focus:text-red-700"
              >
                <MdLogout className="mr-2 text-base" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
