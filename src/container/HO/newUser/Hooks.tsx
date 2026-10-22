"use client";

import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import * as yup from "yup";

import { useDispatch } from "react-redux";
import {
  getAllUserListApi,
  getBranchEmployeeApi,
  getOperateBranchApi,
  getUserGroupApi,
  addUserApi,
  updateUserApi,
  deleteUserApi,
} from "./NewUserApi";
import toast from "react-hot-toast";
import { NewUserRow } from "@/src/components/HO/newUser/NewUserTypes";
import { getApiErrorMessage } from "@/src/utils/getApiErrorMessage";

import { useCallback, useEffect, useState } from "react";
import getCookieData from "@/src/utils/getCookieData";
import {
  setAllUserList,
  setBranchEmployee,
  setNewUserPagination,
  setOperateBranch,
  setUserGroup,
} from "./NewUserReducer";

export const useNewUserHooks = () => {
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
    branchId: yup.string(),
    search: yup.string(),
  });

  const form = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      branchId: "",
      search: "",
    },
  });

  const addFormSchema = yup.object({
    userId: yup.string(),
    addBranchId: yup.string().required("Branch Id is required"),
    addEmp: yup.string().required("Employee is required"),
    userName: yup.string().required("User Name is required"),
    underGroup: yup.string().required("Under Group is required"),
    changePassword: yup.boolean(),
    password: yup.string().when("userId", {
      is: (val: any) => !val || val === "",
      then: (schema) => schema.required("Password is required"),
      otherwise: (schema) => schema.notRequired(),
    }),
    confirmPassword: yup.string().when("userId", {
      is: (val: any) => !val || val === "",
      then: (schema) =>
        schema
          .required("Confirm Password is required")
          .oneOf([yup.ref("password")], "Passwords do not match"),
      otherwise: (schema) =>
        schema
          .notRequired()
          .oneOf([yup.ref("password"), ""], "Passwords do not match"),
    }),
    activeState: yup.boolean(),
  });
  const addForm = useForm({
    resolver: yupResolver(addFormSchema),
    defaultValues: {
      userId: "",
      addBranchId: "",
      addEmp: "",
      userName: "",
      underGroup: "",
      changePassword: false,
      password: "",
      confirmPassword: "",
      activeState: false,
    },
  });

  const getAllUserListApiCall = async (
    branchid: string,
    pageNo: string,
    name: string,
  ) => {
    try {
      const res = await getAllUserListApi(branchid, pageNo, name);
      if (res.status === 200) {
        dispatch(setAllUserList(res.data.data));
        dispatch(setNewUserPagination(res.data.pagination));
      }
    } catch (error) {
      dispatch(setAllUserList([]));
      dispatch(setNewUserPagination(null));
    }
  };

  const onSubmit = useCallback(
    (data: any, currentPage?: string) => {
      console.log("onSubmit", data);

      if (!orgBranchId) return;
      try {
        if (currentPage === undefined) {
          currentPage = "1";
        }

        getAllUserListApiCall(
          data.branchId || orgBranchId.toString(),
          currentPage,
          data.search ?? "",
        );
      } catch (error) {
        console.error("Error submitting form:", error);
      }
    },
    [orgBranchId],
  );

  const getOperateBranchApiCall = async (branchid: string) => {
    try {
      const res = await getOperateBranchApi(branchid);
      if (res.status === 200) {
        dispatch(setOperateBranch(res.data.details));
      }
    } catch (error) {
      dispatch(setOperateBranch([]));
    }
  };

  const getBranchEmployeeApiCall = async (branchid: string) => {
    try {
      const res = await getBranchEmployeeApi(branchid);
      if (res.status === 200) {
        dispatch(setBranchEmployee(res.data.details));
      }
    } catch (error) {
      dispatch(setBranchEmployee([]));
    }
  };

  const getUserGroupApiCall = async () => {
    try {
      const res = await getUserGroupApi();
      if (res.status === 200) {
        dispatch(setUserGroup(res.data.details));
      }
    } catch (error) {
      dispatch(setUserGroup([]));
    }
  };

  const onSubmitAdd = useCallback(
    async (data: any) => {
      console.log("onSubmitAdd", data);
      const payload = {
        branch_id: data.addBranchId,
        emp_id: data.addEmp,
        user_name: data.userName,
        grp_id: data.underGroup,
        password: data.password,
        act_state: data.activeState ? 1 : 0,
      };
      try {
        const res = await addUserApi(payload);
        if (res.data.message === "Error Found") {
          toast.error(res.data?.details || "Failed to add user");
          return false;
        } else {
          toast.success(res.data?.details || "User added successfully");
          if (orgBranchId) {
            getAllUserListApiCall(orgBranchId.toString(), "1", "");
          }
          addForm.reset();
          return true;
        }
      } catch (error: any) {
        console.error("Error adding user:", error);
        toast.error(
          error.response?.data?.details ||
            error.message ||
            "Failed to add user",
        );
      }
      return false;
    },
    [orgBranchId, addForm],
  );

  const onSubmitUpdate = useCallback(
    async (data: any) => {
      // console.log("onSubmitUpdate", data);
      const payload: any = {
        user_id: data.userId,
        branch_id: data.addBranchId,
        emp_id: data.addEmp,
        user_name: data.userName,
        grp_id: data.underGroup,
        active_state: data.activeState ? 1 : 0,
      };
      if (data.changePassword && data.password) {
        payload.password = data.password;
      }
      try {
        const res = await updateUserApi(payload);
        if (res.data.message === "Success") {
          toast.success(res.data?.details);
          if (orgBranchId) {
            getAllUserListApiCall(orgBranchId.toString(), "1", "");
          }
          addForm.reset();
          return true;
        } else {
          toast.error(res.data?.details || "Failed to update user");
          return false;
        }
      } catch (error: any) {
        console.error("Error updating user:", error);
        toast.error(
          error.response?.data?.details ||
            error.message ||
            "Failed to update user",
        );
      }
      return false;
    },
    [orgBranchId, addForm],
  );

  const deleteUserApiCall = async (row: NewUserRow): Promise<boolean> => {
    if (row.User_Id == null) {
      toast.error("User id is missing");
      return false;
    }
    try {
      const res = await deleteUserApi(row.User_Id);
      if (res?.status === 200) {
        toast.success(res?.data?.message || "User deleted successfully");
        onSubmit(form.getValues());
        return true;
      }
      return false;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete user"));
      return false;
    }
  };

  return {
    form,
    deleteUserApiCall,
    getAllUserListApiCall,
    orgBranchId,
    onSubmit,
    getOperateBranchApiCall,
    addForm,
    onSubmitAdd,
    onSubmitUpdate,
    getBranchEmployeeApiCall,
    getUserGroupApiCall,
  };
};
