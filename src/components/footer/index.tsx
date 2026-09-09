"use client";

import { Skeleton } from "@/src/components/ui/skeleton";
import { useEffect, useState } from "react";
import getCookieData from "@/src/utils/getCookieData";

const Footer = () => {
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [orgName, setOrgName] = useState<string | null>(null);
  const [orgCode, setOrgCode] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setStartDate(getCookieData<string | null>("PrioBankStartDate"));
    setEndDate(getCookieData<string | null>("PrioBankEndDate"));
    setOrgName(getCookieData<string | null>("PriBrName"));
    setOrgCode(getCookieData<string | null>("PriBrCode"));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <footer className="flex h-10 w-full shrink-0 items-center justify-between gap-2 overflow-hidden border-t border-white/10 bg-[#00264D] px-3 sm:gap-4 sm:px-6">
      <div className="min-w-0 truncate text-[10px] text-white/50 sm:text-xs">
        Branch:{" "}
        <span className="font-semibold text-white/70">
          {orgName ? (
            `${orgName}${orgCode ? ` (${orgCode})` : ""}`
          ) : (
            <Skeleton className="inline-block h-3 w-16 align-middle rounded bg-white/15" />
          )}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 text-[10px] text-white/50 sm:text-xs">
        <span className="whitespace-nowrap">FY:</span>
        <span className="font-semibold whitespace-nowrap text-white/70">
          {startDate ? (
            startDate.slice(0, 4)
          ) : (
            <Skeleton className="inline-block h-3 w-10 align-middle rounded bg-white/15" />
          )}
          {" – "}
          {endDate ? (
            endDate.slice(0, 4)
          ) : (
            <Skeleton className="inline-block h-3 w-10 align-middle rounded bg-white/15" />
          )}
        </span>
      </div>

      <div className="hidden shrink-0 items-center gap-1.5 text-[10px] text-white/50 sm:flex sm:text-xs">
        <span className="hidden whitespace-nowrap md:inline">
          Current Date & Time:
        </span>
        <span className="font-semibold whitespace-nowrap text-white/70">
          {mounted ? (
            <>
              {currentTime.toLocaleDateString("en-US", {
                month: "short",
                day: "2-digit",
                year: "numeric",
              })}{" "}
              {currentTime.toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false,
              })}
            </>
          ) : (
            <Skeleton className="inline-block h-3 w-[140px] align-middle rounded bg-white/15" />
          )}
        </span>
      </div>
    </footer>
  );
};

export default Footer;
