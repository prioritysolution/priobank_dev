import { useState } from "react";
import toast from "react-hot-toast";
import Cookies from "js-cookie";

import { ApiResponse } from "@/src/container/ApiTypes";
import { useDispatch } from "react-redux";
// import { getLogoutAPI, getNotificationAPI, getSidebarAPI } from "./SidebarApis";
// import { getSidebarData } from "./SidebarReducer";
import { useRouter } from "next/navigation";
import { getUserDashboardAPI } from "./sidebarApis";
import { getSidebarData } from "./sidebarReducer";

export const useSidebar = () => {
  const router = useRouter();
  const dispatch = useDispatch();

  const [loading, setLoading] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  // const handleLogout = () => {
  //   getLogutApiCall();
  // };

  // Function to call the login API
  const getSidebarApiCall = async () => {
    setLoading(true);

    try {
      const res: ApiResponse = await getUserDashboardAPI();

      if (res.status === 200) {
        dispatch(getSidebarData(res?.data?.data));
      } else {
        dispatch(getSidebarData([]));
        toast.error(res.data.message || "No data available");
      }
    } catch (err) {
      console.error("Sidebar API Error:", err);
      dispatch(getSidebarData([]));
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // logout get api call
  // const getLogutApiCall = async () => {
  //   setLoading(true);
  //   try {
  //     const res = await getLogoutAPI();
  //     if (res.status === 200) {
  //       setLogoutLoading(true);
  //       router.push("/login");
  //       Cookies.remove("chilloptixClientToken");
  //       Cookies.remove("chilloptixClientOrgId");
  //       Cookies.remove("chilloptixClientOrgName");
  //       Cookies.remove("chilloptixClientOrgAddress");
  //       Cookies.remove("chilloptixClientOrgMobile");
  //       Cookies.remove("chilloptixClientOrgReg");
  //       Cookies.remove("chilloptixClientOrgRegDate");
  //       Cookies.remove("chilloptixClientFinStartDate");
  //       Cookies.remove("chilloptixClientFinEndDate");
  //       Cookies.remove("chilloptixClientFinId");
  //       toast.success(res.data.message);
  //     } else {
  //       toast.error(res.data.message);
  //     }
  //   } catch (err) {
  //     toast.error("Something went wrong");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  return {
    loading,
    getSidebarApiCall,
    // handleLogout,
    // logoutLoading,
    // setLogoutLoading,
  };
};
