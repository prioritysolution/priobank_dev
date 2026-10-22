import Cookies from "js-cookie";

type CookieKey =
  | "PrioBankToken"
  | "PrioBankBranchId"
  | "PrioBankUserName"
  | "PrioBankFinId"
  | "PrioBankStartDate"
  | "PrioBankEndDate"
  | "PriOrgName"
  | "PriOrgAdd"
  | "PriOrgMail"
  | "PriOrgCont"
  | "PriBrCode"
  | "PriBrName"
  | "PriBrAdd"
  | "PriBrCert_Print"
  | "PrioBankIsAdmin"
  | "PrioBankUserPhone";

const getCookieData = <T = unknown>(key: CookieKey): T | null => {
  const cookieValue = Cookies.get(key);

  if (!cookieValue) return null;

  try {
    // Attempt to parse as JSON and return
    return JSON.parse(cookieValue) as T;
  } catch {
    // If parsing fails, try to convert to number for numeric types
    if (
      typeof cookieValue === "string" &&
      !isNaN(Number(cookieValue)) &&
      cookieValue.trim() !== ""
    ) {
      return Number(cookieValue) as T;
    }
    // Otherwise return raw value
    return cookieValue as T;
  }
};

export default getCookieData;
