"use client";

import getCookieData from "@/src/utils/getCookieData";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useState, useMemo, useCallback } from "react";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import * as yup from "yup";
import toast from "react-hot-toast";
import {
  addEmployeeApi,
  deleteEmployeeApi,
  employeeListApi,
  getOperateBranchApi,
  updateEmployeeApi,
} from "./AddEmployeeApi";
import { setEmployeeList, setOperateBranch } from "./AddEmployeeReducer";
import { getBankDetailsApi } from "@/src/container/members/addNew/AddNewApi";
import { format } from "date-fns";
import { EmployeeRow } from "@/src/components/branches/addEmployee/EmployeeTable";
import { getApiErrorMessage } from "@/src/utils/getApiErrorMessage";

// ✅ Custom debounce (stable)
const debounce = <T extends (...args: any[]) => void>(
  func: T,
  delay: number,
) => {
  let timeoutId: NodeJS.Timeout;

  const debouncedFn = (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };

  const cancel = () => clearTimeout(timeoutId);

  return { fn: debouncedFn, cancel };
};

export const useAddEmployee = () => {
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
    name: yup.string().required("Name is required"),
    guardianName: yup.string().optional(),
    gender: yup.string().required("Gender is required"),
    dateOfBirth: yup.string().required("Date of birth is required"),
    address: yup.string().optional(),
    mobile: yup.string().required("Mobile is required"),
    email: yup.string().optional(),
    idCard: yup.string().optional(),
    qualification: yup.string().optional(),
    joiningDate: yup.string().required("Joining date is required"),
    designation: yup.string().required("Designation is required"),
    salary: yup.string().required("Salary is required"),
    ifsc: yup.string().required("IFSC is required"),
    bankName: yup.string().optional(),
    branchName: yup.string().optional(),
    accountNo: yup.string().required("Account number is required"),
    branch: yup.string().optional(),
  });

  const form = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      name: "",
      guardianName: "",
      gender: "",
      dateOfBirth: "",
      address: "",
      mobile: "",
      email: "",
      idCard: "",
      qualification: "",
      joiningDate: "",
      designation: "",
      salary: "",
      ifsc: "",
      bankName: "",
      branchName: "",
      accountNo: "",
      branch: "",
    },
  });

  const handleaddEmployeeApiCall = async (data: any) => {
    console.log("handleaddEmployeeApiCall=", data);
    const palody = {
      deg_cd: data.designation,
      emp_name: data.name,
      gur_name: data.guardianName,
      add: data.address,
      gender: data.gender,
      mobile: data.mobile,
      mail: data.email,
      id_card: data.idCard,
      dob: data.dateOfBirth ? format(data.dateOfBirth, "yyyy-MM-dd") : "",
      join_date: data.joiningDate ? format(data.joiningDate, "yyyy-MM-dd") : "",
      qulf: data.qualification,
      salary: data.salary,
      bank_name: data.bankName,
      bank_ifsc: data.ifsc,
      acct_no: data.accountNo,
      branch_id: data.branch,
    };
    try {
      const res = await addEmployeeApi(palody);
      if (res.status === 200) {
        toast.success("Employee added successfully");
        // Refresh employee list
        if (orgBranchId) {
          employeeListApiCall(orgBranchId.toString());
        }
      }
    } catch (error: any) {
      console.error("Error adding employee:", error);
      if (error?.response?.data?.error) {
        toast.error(error.response.data.error);
      } else if (error?.message) {
        toast.error(error.message);
      } else {
        toast.error("Failed to add employee");
      }
    }
  };

  const handleupdateEmployeeApiCall = async (data: any) => {
    console.log("updateEmployeeApi=", data);
    try {
      const payload = {
        emp_id: data.Emp_Id,
        deg_cd: data.designation,
        emp_name: data.name,
        gur_name: data.guardianName,
        add: data.address,
        gender: data.gender,
        mobile: data.mobile,
        mail: data.email,
        id_card: data.idCard,
        dob: data.dateOfBirth ? format(data.dateOfBirth, "yyyy-MM-dd") : "",
        join_date: data.joiningDate
          ? format(data.joiningDate, "yyyy-MM-dd")
          : "",
        qulf: data.qualification,
        salary: data.salary,
        bank_name: data.bankName,
        bank_ifsc: data.ifsc,
        acct_no: data.accountNo,
        branch_id: data.branch,
      };

      const res = await updateEmployeeApi(payload); // This should be updateEmployeeApi
      if (res.status === 200) {
        toast.success("Employee updated successfully");
        // Refresh employee list
        if (orgBranchId) {
          employeeListApiCall(orgBranchId.toString());
        }
      }
    } catch (error: any) {
      console.error("Error updating employee:", error);
      if (error?.response?.data?.error) {
        toast.error(error.response.data.error);
      } else if (error?.message) {
        toast.error(error.message);
      } else {
        toast.error("Failed to update employee");
      }
    }
  };

  const employeeListApiCall = async (branchid: string) => {
    try {
      const res = await employeeListApi(branchid);
      if (res.status === 200) {
        dispatch(setEmployeeList(res.data.details));
      }
    } catch (error) {
      dispatch(setEmployeeList([]));
    }
  };

  const getBankDetailsApiCALL = async (bankIfsc: string) => {
    try {
      if (!bankIfsc) return;

      const res = await getBankDetailsApi(bankIfsc);
      if (res?.status === 200) {
        // dispatch(setBankDetails(res?.data.data));
        form.setValue("bankName", (res?.data as any)?.bank_name || "");
        form.setValue("branchName", (res?.data as any)?.branch_name || "");
      }
    } catch (error: any) {
      // dispatch(setBankDetails([]));
      form.setValue("bankName", "");
      form.setValue("branchName", "");

      // Extract error message from API response if available
      if (error?.response?.data?.error) {
        toast.error(error.response.data.error);
      } else if (error?.message) {
        toast.error(error.message);
      } else {
        toast.error("Failed to fetch bank details");
      }
    }
  };

  // ✅ Memoized API calls to prevent unnecessary re-renders
  const memoizedGetBankDetailsApiCall = useCallback((bankIfsc: string) => {
    getBankDetailsApiCALL(bankIfsc);
  }, []);

  // ✅ Debounced functions (FIXED)
  const debouncedBankSearch = useMemo(
    () =>
      debounce((bankIfsc: string) => {
        memoizedGetBankDetailsApiCall(bankIfsc);
      }, 500),
    [memoizedGetBankDetailsApiCall],
  );

  // ✅ Watch form values
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      // BANK SEARCH
      if (name === "ifsc" || name === undefined) {
        const currentBankIfsc = value.ifsc || "";

        if (currentBankIfsc) {
          debouncedBankSearch.fn(currentBankIfsc);
        }
      }
    });

    return () => {
      subscription.unsubscribe();
      debouncedBankSearch.cancel();
    };
  }, [form, debouncedBankSearch]);

  const getOperateBranchApiCall = async (branchId: string) => {
    try {
      const res = await getOperateBranchApi(branchId);
      if (res.status === 200) {
        dispatch(setOperateBranch(res.data.details));
      }
    } catch (error: any) {
      console.log(error.response.data.message);
      dispatch(setOperateBranch([]));
    }
  };

  const deleteEmployeeApiCall = async (row: EmployeeRow): Promise<boolean> => {
    try {
      const res = await deleteEmployeeApi(row.Emp_Id);
      if (res?.status === 200) {
        toast.success(res?.data?.message || "Employee deleted successfully");
        if (orgBranchId) {
          employeeListApiCall(orgBranchId.toString());
        }
        return true;
      }
      return false;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete employee"));
      return false;
    }
  };

  return {
    form,
    handleaddEmployeeApiCall,
    handleupdateEmployeeApiCall,
    deleteEmployeeApiCall,
    employeeListApiCall,
    getBankDetailsApiCALL,
    getOperateBranchApiCall,
    orgBranchId,
  };
};
