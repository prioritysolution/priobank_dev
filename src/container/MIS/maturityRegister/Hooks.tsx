// "use client";

// import { yupResolver } from "@hookform/resolvers/yup";
// import { useForm } from "react-hook-form";
// import { useDispatch } from "react-redux";
// import * as yup from "yup";
// import { useEffect, useState } from "react";
// import getCookieData from "@/src/utils/getCookieData";
// import { format, subMonths } from "date-fns";

// import {
//   getOperateBranchApi,
//   maturityRegisterApi,
// } from "./MaturityRegisterApi";

// import {
//   setMaturityRegister,
//   setOperateBranch,
// } from "./MaturityRegisterReducer";

// import toast from "react-hot-toast";

// export const useMaturityRegisterHooks = () => {
//   const dispatch = useDispatch();

//   const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
//   const [loading, setLoading] = useState(false);

//   // ---------------------------------------------------------
//   // Default Dates
//   // ---------------------------------------------------------
//   const today = new Date();
//   const oneMonthAgo = subMonths(today, 1);

//   // ---------------------------------------------------------
//   // Get Logged-in User Branch
//   // ---------------------------------------------------------
//   useEffect(() => {
//     if (typeof window !== "undefined") {
//       const cookieBranchId =
//         getCookieData<number | null>("PrioBankBranchId");

//       setOrgBranchId(
//         cookieBranchId ? Number(cookieBranchId) : null
//       );
//     }
//   }, []);

//   // ---------------------------------------------------------
//   // Form Validation
//   // ---------------------------------------------------------
//   const formSchema = yup.object({
//     fromDate: yup
//       .mixed()
//       .required("From Date is required"),

//     toDate: yup
//       .mixed()
//       .required("To Date is required"),

//     branchId: yup
//       .string()
//       .required("Branch is required"),
//   });

//   // ---------------------------------------------------------
//   // Form
//   // ---------------------------------------------------------
//   const form = useForm({
//     resolver: yupResolver(formSchema),

//     defaultValues: {
//       fromDate: oneMonthAgo,
//       toDate: today,
//       branchId: "",
//     },
//   });

//   // ---------------------------------------------------------
//   // Get Branch List
//   // ---------------------------------------------------------
//   const getOperateBranchApiCall = async (
//     branchId: string
//   ) => {
//     try {
//       const res = await getOperateBranchApi(branchId);

//       console.log("Operate Branch Response:", res);

//       if (res?.status === 200) {
//         dispatch(
//           setOperateBranch(
//             res?.data?.details ||
//               res?.data?.data ||
//               []
//           )
//         );
//       } else {
//         dispatch(setOperateBranch([]));
//       }
//     } catch (error) {
//       console.error(
//         "Operate Branch API Error:",
//         error
//       );

//       dispatch(setOperateBranch([]));
//     }
//   };

//   // ---------------------------------------------------------
//   // Maturity Register API
//   // ---------------------------------------------------------
//   const maturityRegisterApiCall = async (
//     fromDate: string,
//     toDate: string,
//     branchId: string
//   ) => {
//     try {
//       setLoading(true);

//       const safeBranchId = branchId || "0";

//       console.log(
//         "Maturity Register Request:",
//         {
//           from_date: fromDate,
//           to_date: toDate,
//           branch_id: safeBranchId,
//         }
//       );

//       // REAL API CALL
//       const res = await maturityRegisterApi(
//         fromDate,
//         toDate,
//         safeBranchId
//       );

//       console.log(
//         "Maturity Register Response:",
//         res
//       );

//       // Axios response status
//       if (
//         res?.status === 200 &&
//         res?.data?.status === true
//       ) {
//         const records =
//           res?.data?.data?.records || [];

//         console.log(
//           "Maturity Register Records:",
//           records
//         );

//         dispatch(
//           setMaturityRegister(records)
//         );

//         toast.success(
//           "Maturity Register loaded successfully!"
//         );
//       } else {
//         dispatch(setMaturityRegister([]));

//         toast.error(
//           res?.data?.message ||
//             "Failed to load Maturity Register"
//         );
//       }
//     } catch (error: any) {
//       console.error(
//         "Maturity Register API Error:",
//         error
//       );

//       dispatch(setMaturityRegister([]));

//       toast.error(
//         error?.response?.data?.message ||
//           "Failed to load Maturity Register"
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ---------------------------------------------------------
//   // Submit
//   // ---------------------------------------------------------
//   const onSubmit = async (data: any) => {
//     try {
//       const formattedFromDate = data.fromDate
//         ? format(
//             new Date(data.fromDate),
//             "yyyy-MM-dd"
//           )
//         : "";

//       const formattedToDate = data.toDate
//         ? format(
//             new Date(data.toDate),
//             "yyyy-MM-dd"
//           )
//         : "";

//       const branchId =
//         data.branchId || "0";

//       console.log("Search Parameters:", {
//         from_date: formattedFromDate,
//         to_date: formattedToDate,
//         branch_id: branchId,
//       });

//       await maturityRegisterApiCall(
//         formattedFromDate,
//         formattedToDate,
//         branchId
//       );
//     } catch (error) {
//       console.error(
//         "Maturity Register Submit Error:",
//         error
//       );

//       setLoading(false);
//     }
//   };

//   // ---------------------------------------------------------
//   // Reset Form
//   // ---------------------------------------------------------
//   const resetForm = () => {
//     form.reset({
//       fromDate: oneMonthAgo,
//       toDate: today,
//       branchId:
//         orgBranchId?.toString() || "",
//     });

//     dispatch(
//       setMaturityRegister([])
//     );
//   };

//   return {
//     form,
//     onSubmit,
//     getOperateBranchApiCall,
//     orgBranchId,
//     loading,
//     resetForm,
//   };
// };

"use client";

import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import * as yup from "yup";
import { useEffect, useState } from "react";
import getCookieData from "@/src/utils/getCookieData";
import { format, isAfter, isBefore, startOfDay, subMonths } from "date-fns";
import toast from "react-hot-toast";

import {
  getOperateBranchApi,
  maturityRegisterApi,
} from "./MaturityRegisterApi";

import {
  setMaturityRegister,
  setOperateBranch,
} from "./MaturityRegisterReducer";

const MAX_DATE_RANGE_DAYS = 366;

const formSchema = yup.object({
  fromDate: yup
    .date()
    .typeError("Please select a valid From Date")
    .required("From Date is required")
    .test(
      "not-future",
      "From Date cannot be in the future",
      (value) => {
        if (!value) return false;

        return !isAfter(
          startOfDay(value),
          startOfDay(new Date())
        );
      }
    ),

  toDate: yup
    .date()
    .typeError("Please select a valid To Date")
    .required("To Date is required")
    .test(
      "not-future",
      "To Date cannot be in the future",
      (value) => {
        if (!value) return false;

        return !isAfter(
          startOfDay(value),
          startOfDay(new Date())
        );
      }
    )
    .test(
      "after-from-date",
      "To Date must be greater than or equal to From Date",
      function (value) {
        const { fromDate } = this.parent;

        if (!value || !fromDate) return true;

        return !isBefore(
          startOfDay(value),
          startOfDay(fromDate)
        );
      }
    )
    .test(
      "maximum-range",
      "Date range cannot exceed 1 year",
      function (value) {
        const { fromDate } = this.parent;

        if (!value || !fromDate) return true;

        const from = startOfDay(fromDate);
        const to = startOfDay(value);

        const difference =
          (to.getTime() - from.getTime()) /
          (1000 * 60 * 60 * 24);

        return difference <= MAX_DATE_RANGE_DAYS;
      }
    ),

  branchId: yup
    .string()
    .trim()
    .required("Branch is required"),
});

type MaturityRegisterFormValues = yup.InferType<
  typeof formSchema
>;

export const useMaturityRegisterHooks = () => {
  const dispatch = useDispatch();

  const [orgBranchId, setOrgBranchId] =
    useState<number | null>(null);

  const [loading, setLoading] = useState(false);

  const today = startOfDay(new Date());
  const oneMonthAgo = subMonths(today, 1);

  // ---------------------------------------------------------
  // Get logged-in user's branch
  // ---------------------------------------------------------
  useEffect(() => {
    if (typeof window === "undefined") return;

    const cookieBranchId =
      getCookieData<string | number | null>(
        "PrioBankBranchId"
      );

    setOrgBranchId(
      cookieBranchId !== null &&
        cookieBranchId !== undefined &&
        cookieBranchId !== ""
        ? Number(cookieBranchId)
        : null
    );
  }, []);

  // ---------------------------------------------------------
  // Form
  // ---------------------------------------------------------
  const form = useForm<MaturityRegisterFormValues>({
    resolver: yupResolver(formSchema),

    defaultValues: {
      fromDate: oneMonthAgo,
      toDate: today,
      branchId: "",
    },

    mode: "onSubmit",

    reValidateMode: "onChange",
  });

  // ---------------------------------------------------------
  // Branch API
  // ---------------------------------------------------------
  const getOperateBranchApiCall = async (
    branchId: string
  ) => {
    try {
      const res =
        await getOperateBranchApi(branchId);

      if (res?.status === 200) {
        const branches =
          res?.data?.details ||
          res?.data?.data ||
          [];

        dispatch(
          setOperateBranch(branches)
        );
      } else {
        dispatch(setOperateBranch([]));

        toast.error(
          res?.data?.message ||
            "Unable to load branch list"
        );
      }
    } catch (error) {
      console.error(
        "Operate Branch API Error:",
        error
      );

      dispatch(setOperateBranch([]));

      toast.error(
        "Unable to load branch list"
      );
    }
  };

  // ---------------------------------------------------------
  // Maturity Register API
  // ---------------------------------------------------------
  const maturityRegisterApiCall = async (
    fromDate: string,
    toDate: string,
    branchId: string
  ) => {
    try {
      setLoading(true);

      const safeBranchId =
        branchId || "0";

      const res =
        await maturityRegisterApi(
          fromDate,
          toDate,
          safeBranchId
        );

      if (
        res?.status === 200 &&
        res?.data?.status === true
      ) {
        const records =
          res?.data?.data?.records || [];

        dispatch(
          setMaturityRegister(records)
        );

        if (records.length === 0) {
          toast.success(
            "No maturity records found for the selected filters"
          );
        } else {
          toast.success(
            `${records.length} maturity record${
              records.length > 1 ? "s" : ""
            } loaded successfully`
          );
        }
      } else {
        dispatch(
          setMaturityRegister([])
        );

        toast.error(
          res?.data?.message ||
            "Failed to load Maturity Register"
        );
      }
    } catch (error: any) {
      console.error(
        "Maturity Register API Error:",
        error
      );

      dispatch(
        setMaturityRegister([])
      );

      toast.error(
        error?.response?.data?.message ||
          "Unable to load Maturity Register"
      );
    } finally {
      setLoading(false);
    }
  };

  // ---------------------------------------------------------
  // Submit
  // ---------------------------------------------------------
  const onSubmit = async (
    data: MaturityRegisterFormValues
  ) => {
    const formattedFromDate = format(
      data.fromDate,
      "yyyy-MM-dd"
    );

    const formattedToDate = format(
      data.toDate,
      "yyyy-MM-dd"
    );

    await maturityRegisterApiCall(
      formattedFromDate,
      formattedToDate,
      data.branchId
    );
  };

  // ---------------------------------------------------------
  // Reset
  // ---------------------------------------------------------
  const resetForm = () => {
    form.reset({
      fromDate: oneMonthAgo,
      toDate: today,
      branchId:
        orgBranchId !== null
          ? orgBranchId.toString()
          : "",
    });

    dispatch(
      setMaturityRegister([])
    );
  };

  return {
    form,
    onSubmit,
    getOperateBranchApiCall,
    orgBranchId,
    loading,
    resetForm,
  };
};