"use client";

import getCookieData from "@/src/utils/getCookieData";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import * as yup from "yup";
import {
  addBranchApi,
  deleteBranchApi,
  getBranchListApi,
  getDistListApi,
  getStateListApi,
  updateBranchApi,
} from "./NewBarnchApi";
import { setBranchList, setDistList, setStateList } from "./NewBarnchReducer";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { BranchRow } from "@/src/components/branches/newBranch/BranchTable";
import { getApiErrorMessage } from "@/src/utils/getApiErrorMessage";

export const useNewBranch = () => {
  const dispatch = useDispatch();
  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  useEffect(() => {
    if (typeof window !== undefined) {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");

      // Convert to string and provide fallback
      setOrgBranchId(cookieBranchId);
    }
  }, []);

  const formSchema = yup.object({
    branchName: yup.string().required("Branch name is required"),
    contactNo: yup.string().required("Contact number is required"),
    email: yup.string().required("Email is required"),
    address: yup.string().required("Address is required"),
    stateId: yup.string().required("State is required"),
    districtId: yup.string().required("District is required"),
    openingDate: yup.string().required("Opening date is required"),
    state: yup.string(),
  });

  const form = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      branchName: "",
      contactNo: "",
      email: "",
      address: "",
      stateId: "",
      districtId: "",
      openingDate: "",
      state: "",
    },
  });

  const getBranchListApiCall = async (branchId: string) => {
    try {
      const res = await getBranchListApi(branchId);
      if (res.status === 200) {
        dispatch(setBranchList(res.data.details));
        // toast.success(res.data.message);
      }
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to fetch branch list",
      );
      dispatch(setBranchList([]));
    }
  };

  const getStateListApiCall = async () => {
    try {
      const res = await getStateListApi();
      if (res.status === 200) {
        dispatch(setStateList(res.data.details));
        // toast.success(res.data.message);
      }
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to fetch state list",
      );
      dispatch(setStateList([]));
    }
  };

  const getDistListApiCall = async (stateId: string) => {
    try {
      const res = await getDistListApi(stateId);
      if (res.status === 200) {
        dispatch(setDistList(res.data.data));
        // toast.success(res.data.message);
      }
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to fetch district list",
      );
      dispatch(setDistList([]));
    }
  };

  const hendeladdBranchApiCall = async (data: any) => {
    const payload = {
      branch_name: data.branchName,
      contact_no: data.contactNo,
      mail_id: data.email,
      address: data.address,
      state: data.stateId,
      dist: data.districtId,
      open_date: data.openingDate ? format(data.openingDate, "yyyy-MM-dd") : "",
    };
    const res = await addBranchApi(payload);
    if (res.status === 200) {
      toast.success(
        res?.data?.details?.message ||
          res?.data?.message ||
          "Branch added successfully",
      );
      getBranchListApiCall(orgBranchId!.toString());
    }
  };

  const hendelupdateBranchApiCall = async (data: any) => {
    // console.log("hendelupdateBranchApiCall", data);

    const payload = {
      branch_id: data.Branch_Id,
      branch_name: data.branchName,
      contact_no: data.contactNo,
      mail_id: data.email,
      address: data.address,
      state: data.stateId,
      dist: data.districtId,
      open_date: data.openingDate ? format(data.openingDate, "yyyy-MM-dd") : "",
      act_state: data.Is_Active,
    };
    const res = await updateBranchApi(payload);
    if (res.status === 200) {
      toast.success(
        res?.data?.details ||
          res?.data?.message ||
          "Branch updated successfully",
      );
      getBranchListApiCall(orgBranchId!.toString());
    }
  };

  const deleteBranchApiCall = async (row: BranchRow): Promise<boolean> => {
    try {
      const res = await deleteBranchApi(row.Branch_Id);
      if (res?.status === 200) {
        toast.success(res?.data?.message || "Branch deleted successfully");
        getBranchListApiCall(orgBranchId!.toString());
        return true;
      }
      return false;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete branch"));
      return false;
    }
  };

  return {
    form,
    getBranchListApiCall,
    getStateListApiCall,
    getDistListApiCall,
    orgBranchId,
    hendeladdBranchApiCall,
    hendelupdateBranchApiCall,
    deleteBranchApiCall,
  };
};
