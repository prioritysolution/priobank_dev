"use client";
import { useRouter } from "next/navigation";
import { ProcessLogOutApi } from "./NavbarApi";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import { clearSupportSession } from "@/src/container/support/RealtimeHooks";
export const useNavbar = () => {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      const res = await ProcessLogOutApi();
      if (res.data.message === "Success") {
        Cookies.remove("PrioBankToken");

        // User details
        Cookies.remove("PrioBankBranchId");
        Cookies.remove("PrioBankUserName");
        Cookies.remove("PrioBankFinId");
        Cookies.remove("PrioBankStartDate");
        Cookies.remove("PrioBankEndDate");
        Cookies.remove("PriOrgName");
        Cookies.remove("PriOrgAdd");
        Cookies.remove("PriOrgMail");
        Cookies.remove("PriOrgCont");
        Cookies.remove("PriBrCode");
        Cookies.remove("PriBrName");
        Cookies.remove("PriBrAdd");
        Cookies.remove("PriBrCert_Print");
        Cookies.remove("PrioBankIsAdmin");
        Cookies.remove("PrioBankUserPhone");
        await clearSupportSession();

        router.push("/login");
      }
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Logout failed");
    }
  };

  return {
    handleLogout,
    // Add any navbar-specific logic here
  };
};
