"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import getCookieData from "@/src/utils/getCookieData";

export default function HomePage() {
  const router = useRouter();
  const [shouldRedirect, setShouldRedirect] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShouldRedirect(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!shouldRedirect) return;

    // Add small delay to ensure cookies are loaded
    setTimeout(() => {
      const token = getCookieData<string>("PrioBankToken");

      router.push(token ? "/dashboard" : "/login");
    }, 100);
  }, [shouldRedirect, router]);

  return (
    <div className="relative flex items-center justify-center min-h-screen bg-[#f7f4ef] overflow-hidden">
      {/* Soft ambient blobs */}
      <div
        className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(180,148,80,0.08) 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute -bottom-32 -left-32 w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(180,148,80,0.06) 0%, transparent 70%)",
        }}
      />

      {/* Corner accents */}
      {[
        "top-4 left-4 border-t border-l",
        "top-4 right-4 border-t border-r",
        "bottom-4 left-4 border-b border-l",
        "bottom-4 right-4 border-b border-r",
      ].map((cls, i) => (
        <div
          key={i}
          className={`absolute w-5 h-5 ${cls} border-[#b49450] opacity-30`}
        />
      ))}

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 py-12">
        {/* Wordmark */}
        <h1 className="font-serif text-5xl sm:text-6xl md:text-[5rem] font-semibold italic text-[#1a1612] tracking-tight leading-none mb-2">
          <span className="text-[#b49450]">Prio</span>Bank
        </h1>
        <p className="text-[11px] font-light tracking-[0.22em] uppercase text-[#9a8e7e] mb-10">
          Banking Management System
        </p>

        {/* Divider */}
        <div
          className="w-px h-9 mb-10"
          style={{
            background:
              "linear-gradient(to bottom, transparent, rgba(180,148,80,0.4), transparent)",
          }}
        />

        {/* Dual-ring spinner */}
        <div className="relative w-16 h-16 mb-5">
          <div
            className="absolute inset-0 rounded-full animate-spin"
            style={{
              border: "1.5px solid rgba(180,148,80,0.15)",
              borderTopColor: "#b49450",
              animationDuration: "1.2s",
            }}
          />
          <div
            className="absolute inset-[10px] rounded-full animate-spin"
            style={{
              border: "1px solid rgba(180,148,80,0.08)",
              borderBottomColor: "rgba(180,148,80,0.5)",
              animationDuration: "2s",
              animationDirection: "reverse",
            }}
          />
        </div>

        {/* Status */}
        <p className="text-sm text-[#9a8e7e] tracking-wide mb-5">
          Authenticating your session…
        </p>

        {/* Shimmer bar */}
        <div
          className="w-40 h-0.5 rounded-full overflow-hidden"
          style={{ background: "rgba(180,148,80,0.12)" }}
        >
          <div
            className="h-full w-[45%] rounded-full"
            style={{
              background:
                "linear-gradient(90deg, transparent, #b49450, transparent)",
              animation: "shimmer 2s ease-in-out infinite",
            }}
          />
        </div>
      </div>

      <style jsx>{`
        @keyframes shimmer {
          0% {
            transform: translateX(-220%);
          }
          100% {
            transform: translateX(440%);
          }
        }
      `}</style>
    </div>
  );
}
