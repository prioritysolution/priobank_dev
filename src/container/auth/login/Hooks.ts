"use client";

import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/src/app/redux/configureStore";
import { setActiveBranch, setLoginFinYear } from "./LoginReducer";
import { getActiveBranchAPI, getLoginFinYearAPI, loginAPI } from "./LoginApi";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";

export const useLoginHooks = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [os, setOS] = useState("Unknown");
  const [IP, setIP] = useState("");
  const [afterLoginLoading, setAfterLoginLoading] = useState(false);

  const formSchema = yup.object({
    financialYear: yup.string().required("Financial Year is required"),
    branchId: yup.string().required("Branch is required"),
    username: yup.string().required("Username is required"),
    password: yup.string().required("Password is required"),
  });
  const formMethods = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      financialYear: "",
      branchId: "",
      username: "",
      password: "",
    },
  });
  const getOS = () => {
    const platform = navigator.platform.toLowerCase();
    if (platform.includes("win")) return "Windows";
    if (platform.includes("mac")) return "MacOS";
    if (platform.includes("linux")) return "Linux";
    if (/iphone|ipod|ipad/.test(platform)) return "iOS";
    if (/android/.test(platform)) return "Android";
    return "Unknown";
  };

  useEffect(() => {
    setOS(getOS());
    fetch("https://api-bdc.net/data/client-ip")
      .then((response) => response.json())
      .then((data) => setIP(data.ipString))
      .catch((error) => console.error("Error fetching IP address:", error));
  }, []);

  const getLoginFinYearAPICALL = async () => {
    try {
      const response = await getLoginFinYearAPI();
      dispatch(setLoginFinYear(response.data.details));
    } catch (error) {
      dispatch(setLoginFinYear([]));
      console.error("Error fetching login fin year:", error);
    }
  };

  const getActiveBranchAPICALL = async () => {
    try {
      const response = await getActiveBranchAPI();
      dispatch(setActiveBranch(response.data.details));
    } catch (error) {
      dispatch(setActiveBranch([]));
      console.error("Error fetching active branch:", error);
    }
  };

  // Get branch data at hook level (where hooks are allowed)
  const activeBranch = useSelector(
    (state: RootState) => state?.auth?.activeBranch || [],
  );

  const handleLoginSubmit = (value: any) => {
    console.log("handleLoginSubmit=", value);
    let data = {
      ...value,
      user_device: os,
      user_ip: IP,
    };
    console.log("data=", data);
    loginAPICALL(data, activeBranch);
  };

  const loginAPICALL = async (item: any, branchData: any[]) => {
    try {
      const payload = {
        user_name: item.username?.trim(),
        password: item.password?.trim(),
        branch_id: item.branchId,
        user_device: os || "Unknown",
        user_ip: IP || "0.0.0.0",
      };

      console.log("Final payload:", payload);

      const response = await loginAPI(payload);

      if (response.data.message === "Login Successful") {
        formMethods.reset();
        toast.success(response.data.message);

        // Store all user data in cookies
        const userData = response.data?.data;
        console.log("userData", userData);

        if (!userData) {
          throw new Error("User data not found in response");
        }

        const cookieOptions = {
          expires: 7, // 7 days expiration
          secure: process.env.NODE_ENV === "production", // Secure cookies in production
          sameSite: "Strict" as const, // Prevent CSRF attacks
          path: "/",
        };

        // Authentication token
        Cookies.set("PrioBankToken", response.data.token, cookieOptions);

        // User details
        Cookies.set("PrioBankBranchId", userData.Branch_Id, cookieOptions);
        Cookies.set("PrioBankUserName", userData.user_Name, cookieOptions);
        Cookies.set("PrioBankFinId", userData.Fin_Id, cookieOptions);
        Cookies.set("PrioBankStartDate", userData.Start_Date, cookieOptions);
        Cookies.set("PrioBankEndDate", userData.End_Date, cookieOptions);
        Cookies.set("PriOrgName", userData.Org_Name, cookieOptions);
        Cookies.set("PriOrgAdd", userData.Org_Add, cookieOptions);
        Cookies.set("PriOrgMail", userData.Org_Mail, cookieOptions);
        Cookies.set("PriOrgCont", userData.Org_Cont, cookieOptions);
        Cookies.set("PriBrCode", userData.Br_Code, cookieOptions);
        Cookies.set("PriBrName", userData.Br_Name, cookieOptions);
        Cookies.set("PriBrAdd", userData.Br_Add, cookieOptions);
        Cookies.set("PriBrCert_Print", userData.Cert_Print, cookieOptions);
        Cookies.set("PrioBankIsAdmin", userData.Is_Admin, cookieOptions);
        Cookies.set("PrioBankUserPhone", userData.Phone ?? "", cookieOptions);

        router.push("/");
      } else {
        toast.error(response.data.details);
      }
    } catch (error: any) {
      console.error("Error logging in:", error);
      console.error("Error response:", error.response?.data);
      // Add error handling here (e.g., show error message)
      throw error;
    }
  };

  return {
    formMethods,
    getLoginFinYearAPICALL,
    getActiveBranchAPICALL,
    handleLoginSubmit,
  };
};
