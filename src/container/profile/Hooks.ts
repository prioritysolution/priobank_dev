"use clicent";

import { useDispatch, useSelector } from "react-redux";
import { getProfileApi, updatePasswdApi } from "./ProfileApi";
import { setProfileData } from "./ProfileReducer";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import toast from "react-hot-toast";
import { useCallback } from "react";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";

export const useProfile = () => {
  const router = useRouter();

  const dispatch = useDispatch();
  const profileData = useSelector((state: any) => state.profile.profileData);

  const formschema = yup.object().shape({
    newPassword: yup.string().required("New password is required"),
    confirmPassword: yup
      .string()
      .required("Confirm password is required")
      .oneOf([yup.ref("newPassword")], "Passwords must match"),
  });

  const form = useForm({
    resolver: yupResolver(formschema),
    defaultValues: {
      //   currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const handleLogout = useCallback(() => {
    Cookies.remove("PrioBankToken");
    router.push("/login");
  }, [router]);

  const getProfileApiCall = async () => {
    try {
      const res = await getProfileApi();
      if (res?.status === 200) {
        dispatch(setProfileData(res?.data.details[0]));
      }
    } catch (error) {
      console.log(error);
      dispatch(setProfileData(null));
    }
  };

  const updatePasswdApiCall = async (data: any) => {
    // console.log("updatePasswdApi data=", data);
    try {
      const res = await updatePasswdApi(data.newPassword);
      if (res?.status === 200) {
        handleLogout();
        toast.success(res.data.details);
      }
    } catch (error) {
      console.log(error);
      toast.error("Failed to update password");
    }
  };

  return {
    profileData,
    getProfileApiCall,
    updatePasswdApiCall,
    form,
  };
};
