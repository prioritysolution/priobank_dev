import { useState, useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { Form } from "@/src/components/ui/form";
import DropdownField from "@/src/common/formFields/DropdownField";
import InputField from "@/src/common/formFields/InputField";
import { useSelector } from "react-redux";

// ✅ OPTION A — logo is in src/assets/
import logoImg from "@/assets/logo5.jpg";
import { RootState } from "@/src/app/redux/configureStore";

// ✅ OPTION B — logo is in /public folder (comment out Option A and use this)
// const logoImg = "/logo5.jpg";

interface LoginComponentProps {
  form: any;
  handleLoginSubmit: (value: any) => void;
}

export function LoginComponent({
  form,
  handleLoginSubmit,
}: LoginComponentProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Add login-page class to body to hide scrollbar
  useEffect(() => {
    document.body.classList.add("login-page");

    return () => {
      document.body.classList.remove("login-page");
    };
  }, []);

  const LoginFinYear = useSelector(
    (state: RootState) => state?.auth?.LoginFinYear || [],
  );
  const activeBranch = useSelector(
    (state: RootState) => state?.auth?.activeBranch || [],
  );

  return (
    <div
      className={cn(
        "login-page min-h-screen w-full flex items-center justify-center px-4 py-8 relative overflow-hidden",
      )}
      style={{
        background:
          "linear-gradient(145deg, #daeaf8 0%, #eaf3fb 35%, #cfe2f5 70%, #d8ecfa 100%)",
      }}
    >
      {/* Ambient blobs */}
      <div
        className="absolute top-0 left-0 w-72 h-72 rounded-full pointer-events-none -translate-x-1/4 -translate-y-1/4"
        style={{
          background:
            "radial-gradient(circle, rgba(21,96,189,0.12) 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute bottom-0 right-0 w-80 h-80 rounded-full pointer-events-none translate-x-1/4 translate-y-1/4"
        style={{
          background:
            "radial-gradient(circle, rgba(30,136,229,0.10) 0%, transparent 70%)",
        }}
      />

      {/* Bottom wave */}
      <div
        className="absolute bottom-0 left-0 right-0 h-28 pointer-events-none"
        style={{
          background: "rgba(186, 214, 241, 0.28)",
          borderRadius: "80% 80% 0 0 / 60px 60px 0 0",
        }}
      />

      {/* ── Card ── */}
      <div
        className="relative z-10 w-full max-w-sm sm:max-w-md rounded-3xl px-6 sm:px-8 pt-7 pb-6"
        style={{
          background: "rgba(240, 248, 255, 0.95)",
          backdropFilter: "blur(8px)",
          border: "1px solid rgba(180, 210, 240, 0.6)",
          boxShadow:
            "0 2px 0px rgba(255,255,255,0.9) inset, 0 20px 60px rgba(21,96,189,0.16), 0 4px 16px rgba(21,96,189,0.10)",
        }}
      >
        {/* ── Logo Section ── */}
        <div className="flex flex-col items-center mb-5">
          <div
            className="relative mb-3"
            style={{
              width: 100,
              height: 100,
              borderRadius: "50%",
              padding: 4, // ring thickness
              background: "linear-gradient(135deg, #1560bd 0%, #1e88e5 100%)",
              boxShadow:
                "0 6px 24px rgba(21,96,189,0.35), 0 2px 6px rgba(21,96,189,0.20)",
            }}
          >
            {/* White inner circle */}
            <div
              className="w-full h-full rounded-full overflow-hidden flex items-center justify-center"
              style={{ background: "#ffffff" }}
            >
              {!imgError ? (
                <img
                  // src={logoImg}
                  src="/logo2.jpeg"
                  alt="Company Logo"
                  onError={() => setImgError(true)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain", // ✅ full logo visible, no crop
                    objectPosition: "center",
                    padding: "7px", // inner breathing room
                  }}
                />
              ) : (
                // Fallback SVG if image fails
                <svg
                  viewBox="0 0 48 48"
                  className="w-10 h-10"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <circle cx="24" cy="15" r="7" fill="#1560bd" />
                  <path
                    d="M8 40c0-8.837 7.163-16 16-16s16 7.163 16 16"
                    fill="#1e88e5"
                  />
                </svg>
              )}
            </div>
          </div>

          {/* Company name */}
          <h1
            className="text-center font-extrabold text-[11px] sm:text-[13.5px] uppercase tracking-wide leading-snug  mb-1"
            style={{ color: "#1a3a5c" }}
          >
            Micro Finance Credit Cooperative Society Ltd.
          </h1>

          {/* Secure login tag */}
          <p
            className="text-center font-semibold text-[11px] sm:text-[12px] tracking-widest uppercase"
            style={{ color: "#1976d2" }}
          >
            Secure Login
          </p>

          {/* Blue accent divider */}
          <div
            className="w-10 h-0.5 rounded-full mt-2.5"
            style={{ background: "linear-gradient(90deg, #1560bd, #1e88e5)" }}
          />
        </div>

        {/* ── Form ── */}
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleLoginSubmit)}
            autoComplete="off"
          >
            <div className="flex flex-col gap-3">
              <DropdownField
                label="Financial Year"
                name="financialYear"
                control={form.control}
                options={LoginFinYear}
                optionLabelKey="Fin_Year"
                defaultValue={
                  (
                    LoginFinYear as Array<{
                      Id: number;
                      Fin_Year: string;
                      Is_Active: number;
                    }>
                  ).find((year) => year.Is_Active === 1)?.Id
                }
              />

              <DropdownField
                label="Branch"
                name="branchId"
                control={form.control}
                options={activeBranch}
                optionLabelKey="Branch_Name"
                isSearch={true}
                disableSorting={true}
                defaultValue={
                  (
                    activeBranch as Array<{
                      Branch_Id: number;
                      Branch_Code: string;
                      Branch_Name: string;
                      Is_Head: number | null;
                    }>
                  ).find((branch) => branch.Is_Head === 1)?.Branch_Id
                }
              />

              <InputField
                label="User Name"
                name="username"
                type="text"
                placeholder="Enter username"
                control={form.control}
              />

              {/* Password + eye toggle */}
              <div className="relative">
                <InputField
                  label="Password"
                  name="password"
                  type="password"
                  placeholder="Enter password"
                  control={form.control}
                />
              </div>

              {/* Login button */}
              <button
                type="submit"
                disabled={form.formState?.isSubmitting}
                className="cursor-pointer w-full mt-1 py-3 rounded-xl text-white font-extrabold text-sm tracking-widest uppercase transition-all duration-200 hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden group"
                style={{
                  background:
                    "linear-gradient(90deg, #1560bd 0%, #1e88e5 100%)",
                  boxShadow:
                    "0 4px 18px rgba(21,96,189,0.38), 0 1px 4px rgba(21,96,189,0.2)",
                }}
              >
                {/* Shimmer sweep */}
                <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-500 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                <span className="relative">
                  {form.formState?.isSubmitting ? "LOGGING IN…" : "LOGIN"}
                </span>
              </button>

              <div className="flex justify-end">
                <a
                  href="#"
                  className="text-xs text-[#90a4ae] hover:text-[#1976d2] hover:underline transition-colors"
                >
                  Forgot Password?
                </a>
              </div>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
