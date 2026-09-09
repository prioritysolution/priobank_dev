// "use client";

// import { useForm } from "react-hook-form";
// import * as yup from "yup";
// import { yupResolver } from "@hookform/resolvers/yup";
// import { useDispatch } from "react-redux";
// import { useState, useEffect } from "react";
// import { format, subMonths } from "date-fns";
// import toast from "react-hot-toast";
// import { setAchievementData, clearAchievementData } from "./AchievementDetailsReducer";
// import { getAchievementDetailsApi } from "./AchievementDetailsApi";

// export const useAchievementDetailsHook = () => {
//   const dispatch = useDispatch();
  
//   // 🔥 FIX 1: Split into two loading states
//   const [loading, setLoading] = useState(false); // Used for full page wipe (Search)
//   const [isFetchingPage, setIsFetchingPage] = useState(false); // Used for soft load (Pagination)

//   const today = new Date();
//   const oneMonthAgo = subMonths(today, 1);

//   const formSchema = yup.object({
//     agentCode: yup.string().optional(),
//     fromDate: yup.mixed().required("From Date is Required"),
//     toDate: yup.mixed().required("To Date is Required"),
//   });

//   const form = useForm({
//     resolver: yupResolver(formSchema),
//     defaultValues: {
//       agentCode: "", 
//       fromDate: oneMonthAgo as any,
//       toDate: today as any,
//     },
//   });

//   // Added isPageChange boolean to trigger the correct loading state
//   const fetchAchievementData = async (data: any, pageNo: number, isPageChange: boolean = false) => {
//     if (isPageChange) {
//       setIsFetchingPage(true); // Show overlay over table
//     } else {
//       setLoading(true); // Wipe everything
//       dispatch(clearAchievementData()); 
//     }

//     try {
//       const formattedFromDate = data.fromDate ? format(new Date(data.fromDate), "yyyy-MM-dd") : "";
//       const formattedToDate = data.toDate ? format(new Date(data.toDate), "yyyy-MM-dd") : "";

//       const res = await getAchievementDetailsApi(
//         data.agentCode || "", 
//         formattedFromDate, 
//         formattedToDate, 
//         String(pageNo)
//       );

//       if (res?.status === 200) {
//         dispatch(setAchievementData({ 
//           data: res.data.data, 
//           pagination: res.data.pagination
//         }));
//       } else {
//         if (!isPageChange) dispatch(clearAchievementData());
//       }
//     } catch (error) {
//       console.error("error=", error);
//       if (!isPageChange) dispatch(clearAchievementData());
//       toast.error("Failed to load achievement data");
//     } finally {
//       setLoading(false);
//       setIsFetchingPage(false);
//     }
//   };

//   const onSubmit = (data: any) => {
//     // New Search (isPageChange = false)
//     fetchAchievementData(data, 1, false);
//   };

//   const handlePageChange = (newPage: number) => {
//     // Pagination (isPageChange = true)
//     fetchAchievementData(form.getValues(), newPage, true);
//   };

//   useEffect(() => {
//     fetchAchievementData(form.getValues(), 1, false);
//     return () => { dispatch(clearAchievementData()); };
//   }, [dispatch]);

//   const resetForm = () => {
//     form.reset({
//       agentCode: "",
//       fromDate: oneMonthAgo as any,
//       toDate: today as any,
//     });
//     fetchAchievementData(form.getValues(), 1, false);
//   };

//   return {
//     form,
//     onSubmit,
//     resetForm,
//     loading,
//     isFetchingPage, // Exporting the new state
//     handlePageChange,
//   };
// };


"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch } from "react-redux";
import {
  format,
  isAfter,
  isBefore,
  startOfDay,
  subMonths,
} from "date-fns";
import toast from "react-hot-toast";

import {
  setAchievementData,
  clearAchievementData,
} from "./AchievementDetailsReducer";

import { getAchievementDetailsApi } from "./AchievementDetailsApi";

interface AchievementFormValues {
  agentCode?: string;
  fromDate: Date;
  toDate: Date;
}

const formSchema = yup.object({
  agentCode: yup
    .string()
    .trim()
    .optional(),

  fromDate: yup
    .date()
    .typeError("Please select a valid From Date")
    .required("From Date is Required")
    .test(
      "not-future",
      "From Date cannot be in the future",
      (value) => {
        if (!value) return false;

        return !isAfter(
          startOfDay(value),
          startOfDay(new Date()),
        );
      },
    ),

  toDate: yup
    .date()
    .typeError("Please select a valid To Date")
    .required("To Date is Required")
    .test(
      "not-future",
      "To Date cannot be in the future",
      (value) => {
        if (!value) return false;

        return !isAfter(
          startOfDay(value),
          startOfDay(new Date()),
        );
      },
    )
    .test(
      "valid-range",
      "To Date must be greater than or equal to From Date",
      function (value) {
        const { fromDate } = this.parent;

        if (!value || !fromDate) {
          return true;
        }

        return !isBefore(
          startOfDay(value),
          startOfDay(new Date(fromDate)),
        );
      },
    ),
});

export const useAchievementDetailsHook = () => {
  const dispatch = useDispatch();

  const [loading, setLoading] = useState(false);

  const today = new Date();
  const oneMonthAgo = subMonths(today, 1);

  const form = useForm<AchievementFormValues>({
    resolver: yupResolver(formSchema),

    defaultValues: {
      agentCode: "",
      fromDate: oneMonthAgo,
      toDate: today,
    },

    mode: "onSubmit",

    reValidateMode: "onChange",
  });

  /**
   * Fetch Achievement Details
   */
  const fetchAchievementData = async (
    formData: AchievementFormValues,
  ) => {
    setLoading(true);

    // Clear old result before new search
    dispatch(clearAchievementData());

    try {
      const agentCode =
        formData.agentCode?.trim().toUpperCase() || "";

      const fromDate = formData.fromDate
        ? format(
            new Date(formData.fromDate),
            "yyyy-MM-dd",
          )
        : "";

      const toDate = formData.toDate
        ? format(
            new Date(formData.toDate),
            "yyyy-MM-dd",
          )
        : "";

      console.log(
        "======================================",
      );

      console.log(
        "ACHIEVEMENT DETAILS REQUEST",
      );

      console.log({
        agent_code: agentCode,
        from_date: fromDate,
        to_date: toDate,
      });

      console.log(
        "======================================",
      );

      const res = await getAchievementDetailsApi(
        agentCode,
        fromDate,
        toDate,
      );

      console.log(
        "ACHIEVEMENT DETAILS RESPONSE:",
        res.data,
      );

      /**
       * Backend success:
       *
       * {
       *   status: true,
       *   message: "...",
       *   data: {
       *      agent_code,
       *      from_date,
       *      to_date,
       *      overview: {...},
       *      agents: [...]
       *   }
       * }
       */

      if (
        res?.status === 200 &&
        res?.data?.status === true
      ) {
        const achievementData =
          res?.data?.data;

        if (!achievementData) {
          toast.error(
            "No achievement data found",
          );

          dispatch(
            clearAchievementData(),
          );

          return;
        }

        dispatch(
          setAchievementData(
            achievementData,
          ),
        );

        toast.success(
          res?.data?.message ||
            "Achievement Details fetched successfully",
        );

        return;
      }

      dispatch(
        clearAchievementData(),
      );

      toast.error(
        res?.data?.message ||
          "Failed to fetch achievement details",
      );
    } catch (error: any) {
      console.error(
        "======================================",
      );

      console.error(
        "ACHIEVEMENT DETAILS API ERROR",
      );

      console.error(
        "STATUS:",
        error?.response?.status,
      );

      console.error(
        "BACKEND RESPONSE:",
        error?.response?.data,
      );

      console.error(
        "REQUEST URL:",
        error?.config?.url,
      );

      console.error(
        "REQUEST METHOD:",
        error?.config?.method,
      );

      console.error(
        "FULL ERROR:",
        error,
      );

      console.error(
        "======================================",
      );

      dispatch(
        clearAchievementData(),
      );

      toast.error(
        error?.response?.data?.message ||
          "Unable to fetch Achievement Details",
      );
    } finally {
      setLoading(false);
    }
  };

  /**
   * Search
   */
  const onSubmit = async (
    data: AchievementFormValues,
  ) => {
    await fetchAchievementData(data);
  };

  /**
   * Reset
   */
  const resetForm = async () => {
    const resetValues = {
      agentCode: "",
      fromDate: oneMonthAgo,
      toDate: today,
    };

    form.reset(resetValues);

    await fetchAchievementData(
      resetValues,
    );
  };

  /**
   * Initial API call
   */
  useEffect(() => {
    return () => {
      dispatch(
        clearAchievementData(),
      );
    };
  }, [dispatch]);

  return {
    form,
    onSubmit,
    resetForm,
    loading,
  };
};