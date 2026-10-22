"use client";

import getCookieData from "@/src/utils/getCookieData";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import * as yup from "yup";
import toast from "react-hot-toast";
import {
  addNewDegApi,
  deleteDegApi,
  getDegListApi,
  updateDegApi,
} from "./DesignationApi";
import { setDesignationList } from "./DesignationReducer";
import { DesignationRow } from "@/src/components/branches/designation/DesignationTable";
import { getApiErrorMessage } from "@/src/utils/getApiErrorMessage";

export const useDesignation = () => {
  const dispatch = useDispatch();

  const formSchema = yup.object({
    designation: yup.string().required("Designation is required"),
  });

  const form = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      designation: "",
    },
  });

  const getDegListApiCall = async () => {
    try {
      const res = await getDegListApi();
      if (res.status === 200) {
        dispatch(setDesignationList(res.data.details));
      }
    } catch (error: any) {
      console.log(error.response?.data.message);
      dispatch(setDesignationList([]));
    }
  };

  const handeladdNewDegApiCall = async (data: any) => {
    try {
      const payload = {
        deg_name: data.designation,
      };
      const res = await addNewDegApi(payload);
      if (res.status === 200) {
        toast.success(res.data.details);
        getDegListApiCall();
      }
    } catch (error: any) {
      console.log(error.response?.data.message);
      toast.error(error.response?.data.message);
    }
  };

  const handelupdateDegApiCall = async (data: any) => {
    try {
      const payload = {
        deg_id: data.Id,
        deg_name: data.designation,
      };
      const res = await updateDegApi(payload);
      if (res.status === 200) {
        toast.success(res.data.details);
        getDegListApiCall();
      }
    } catch (error: any) {
      console.log(error.response?.data.message);
      toast.error(error.response?.data.message);
    }
  };

  const deleteDegApiCall = async (row: DesignationRow): Promise<boolean> => {
    try {
      const res = await deleteDegApi(row.Desig_Id);
      if (res?.status === 200) {
        toast.success(res?.data?.message || "Designation deleted successfully");
        getDegListApiCall();
        return true;
      }
      return false;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete designation"));
      return false;
    }
  };

  return {
    form,
    getDegListApiCall,
    handeladdNewDegApiCall,
    handelupdateDegApiCall,
    deleteDegApiCall,
  };
};
