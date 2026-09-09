"use client";

import ProfileComponent from "@/src/components/profile";
import { useProfile } from "./Hooks";
import { useEffect } from "react";

const ProfileContainer = () => {
  const { profileData, getProfileApiCall, updatePasswdApiCall, form } =
    useProfile();

  useEffect(() => {
    getProfileApiCall();
  }, []);

  return (
    <ProfileComponent
      profileData={profileData}
      form={form}
      updatePasswdApi={updatePasswdApiCall}
    />
  );
};

export default ProfileContainer;
