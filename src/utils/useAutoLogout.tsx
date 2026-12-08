"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import getCookieData from "@/src/utils/getCookieData";
import Cookies from "js-cookie";
import { getPasswordApi } from "@/src/container/autoLogout/AutoLogoutApi";
import toast from "react-hot-toast";
import { clearSupportSession } from "@/src/container/support/RealtimeHooks";

const INACTIVITY_LIMIT = 15 * 60 * 1000; // 15 minutes
// const INACTIVITY_LIMIT = 30 * 1000; // 30 seconds for development
// const SESSION_TIMEOUT = 30; // seconds until session expires

export default function useAutoLogout() {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const inactivityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resetTimer = useCallback(() => {
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    inactivityTimer.current = setTimeout(() => {
      setShowModal(true);
    }, INACTIVITY_LIMIT);
  }, []);

  useEffect(() => {
    const events = [
      "mousemove",
      "keydown",
      "mousedown",
      "touchstart",
      "scroll",
    ];

    const onActivity = () => {
      const token = getCookieData("PrioBankToken");
      if (token && !showModal) {
        resetTimer();
      }
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (showModal) {
        // If dialog is open, clear session and redirect to login on refresh
        Cookies.remove("PrioBankToken");
        // Note: We can't directly redirect here, but clearing the token
        // will cause the layout to redirect on next load
      }
    };

    events.forEach((e) => window.addEventListener(e, onActivity));
    window.addEventListener("beforeunload", handleBeforeUnload);

    const existingToken = getCookieData("PrioBankToken");
    if (existingToken) {
      resetTimer();
    }

    return () => {
      events.forEach((e) => window.removeEventListener(e, onActivity));
      window.removeEventListener("beforeunload", handleBeforeUnload);
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    };
  }, [resetTimer, showModal]);

  // Replace this with your real auth logic
  const verifyPassword = async (password: string): Promise<boolean> => {
    try {
      const res = await getPasswordApi(password);
      console.log("Password API response:", res.data);
      if (res?.data.message === "Login Successful") {
        toast.success(res.data.details);
        return true;
      }
      toast.error(res?.data.details);
      const loginbuttonValue = res?.data.loginbutton === "1" ? true : false;
      setShowLogout(loginbuttonValue);
      return false;
    } catch {
      return false;
    }
  };

  const handleLogout = useCallback(() => {
    setShowModal(false);
    Cookies.remove("PrioBankToken");
    clearSupportSession();
    router.push("/login");
  }, [router]);

  const SessionTimeoutModal = () => {
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [status, setStatus] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isExpired, setIsExpired] = useState(false);
    // const [remaining, setRemaining] = useState(SESSION_TIMEOUT);
    const [currentTime, setCurrentTime] = useState(new Date());

    // Clock tick
    useEffect(() => {
      const id = setInterval(() => setCurrentTime(new Date()), 1000);
      return () => clearInterval(id);
    }, []);

    // const resetCountdown = useCallback(() => {
    //   setRemaining(SESSION_TIMEOUT);
    //   setIsExpired(false);
    //   setCurrentTime(new Date());
    // }, []);

    const handleStayLoggedInWithPassword = async () => {
      if (!password.trim()) {
        setError("Please enter your password.");
        return;
      }

      setIsLoading(true);
      setError("");

      try {
        const valid = await verifyPassword(password);
        console.log("Password verification result:", valid);
        if (valid) {
          setStatus("Session extended. Welcome back!");
          setPassword("");
          // resetCountdown();
          // Only close dialog if verification succeeds
          setShowModal(false);
          resetTimer();
          setTimeout(() => setStatus(""), 3000);
        } else {
          // Keep dialog open if verification fails
          setError("Incorrect password. Please try again.");
          setShowLogout(true); // Show logout button on failed attempt
        }
      } catch {
        // Keep dialog open if there's an error
        setError("Something went wrong. Please try again.");
        setShowLogout(true); // Show logout button on error
      } finally {
        setIsLoading(false);
      }
    };

    if (!showModal) return null;

    // const progress = (remaining / SESSION_TIMEOUT) * 100;
    // const barColor =
    //   progress < 30
    //     ? "bg-red-500"
    //     : progress < 60
    //       ? "bg-amber-400"
    //       : "bg-amber-400";

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xl w-full max-w-md p-8">
          {/* Icon */}
          <div className="flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-full bg-amber-50 flex items-center justify-center mb-5">
              <svg
                className="w-6 h-6 text-amber-600"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>

            {/* Title & time */}
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              Session timeout
            </h3>
            <p className="text-xs text-gray-400 mb-3 tabular-nums">
              {currentTime.toLocaleDateString(undefined, {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}{" "}
              ·{" "}
              {currentTime.toLocaleTimeString(undefined, {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              })}
            </p>

            <p className="text-sm text-gray-500 leading-relaxed mb-5">
              Your session is about to expire due to inactivity. Enter your
              password to stay logged in.
            </p>

            {/* Expired banner */}
            {isExpired && (
              <div className="w-full mb-5 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600 text-left">
                Your session has expired. Please log in again.
              </div>
            )}

            {/* Password field */}
            {!isExpired && (
              <div className="w-full mb-1 text-left">
                <label className="block text-xs font-medium text-gray-500 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    autoComplete="one-time-code"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
                    }}
                    onKeyDown={(e) =>
                      e.key === "Enter" &&
                      !isLoading &&
                      handleStayLoggedInWithPassword()
                    }
                    placeholder="Enter your password"
                    disabled={isLoading}
                    autoFocus
                    className={`w-full px-3 py-2.5 pr-10 text-sm rounded-lg border text-black bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors disabled:opacity-50 ${
                      error ? "border-red-400 bg-red-50" : "border-gray-200"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <svg
                        className="cursor-pointer w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        viewBox="0 0 24 24"
                      >
                        <path d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg
                        className="cursor-pointer w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        viewBox="0 0 24 24"
                      >
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>

                {/* Inline error */}
                <p
                  className={`mt-1.5 text-xs transition-all ${
                    error ? "text-red-500 opacity-100" : "opacity-0"
                  }`}
                >
                  {error || "‎"}
                </p>
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-3 w-full mt-2">
              {!isExpired && (
                <button
                  onClick={handleStayLoggedInWithPassword}
                  disabled={isLoading || isExpired}
                  className="cursor-pointer flex-1 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 active:scale-95 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Verifying…
                    </>
                  ) : (
                    "Stay logged in"
                  )}
                </button>
              )}
              {showLogout && (
                <button
                  onClick={handleLogout}
                  className="cursor-pointer flex-1 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 active:scale-95 rounded-lg transition-all"
                >
                  Log out
                </button>
              )}
              {/* <button
                onClick={handleLogout}
                className="flex-1 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 active:scale-95 rounded-lg transition-all"
              >
                {isExpired ? "Go to login" : "Log out"}
              </button> */}
            </div>

            {/* Success status */}
            {status && <p className="mt-4 text-xs text-green-600">{status}</p>}
          </div>
        </div>
      </div>
    );
  };

  return { SessionTimeoutModal };
}
