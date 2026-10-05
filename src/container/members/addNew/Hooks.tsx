"use client";

import { useForm, useWatch } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  addProfile,
  getAgentNameApi,
  getBankDetailsApi,
  getChargeDetailsApi,
  getDistListApi,
  getnomRelationApi,
  getOperateBranchApi,
  getStateListApi,
} from "./AddNewApi";
import { useDispatch } from "react-redux";
import {
  setAgentName,
  setBankDetails,
  setChargeDetails,
  setDistList,
  setNomRelation,
  setOperateBranch,
  setStateList,
} from "./AddNewReducer";
import { useEffect, useState, useRef } from "react";
import toast from "react-hot-toast";
import { isValidIfsc, normalizeIfsc } from "@/src/utils/bankDetails";
import { getApiErrorMessage } from "@/src/utils/getApiErrorMessage";
import getCookieData from "@/src/utils/getCookieData";
import { format } from "date-fns";

export const useAddNew = () => {
  const dispatch = useDispatch();

  const [openSuccessMessage, setOpenSuccessMessage] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false)

  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);

  // ✅ prevent duplicate calls
  const lastAgentCode = useRef("");
  const lastIfsc = useRef("");

  // ✅ cancel previous requests (for future API enhancement)
  const agentController = useRef<AbortController | null>(null);
  const bankController = useRef<AbortController | null>(null);

  useEffect(() => {
    if (typeof window !== undefined) {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");
      setOrgBranchId(cookieBranchId);
    }
  }, []);

  // ---------------- FORM ----------------
  const formSchema = yup.object({
    adm_date: yup.string().required("Admission date is required"),
    branchId: yup.string().required("Branch is required"),
    introducer_code: yup.string(),
    introducer_name: yup.string(),
    introducer_Id: yup.string(),
    mem_name: yup.string().required("Member name is required"),
    guradianName: yup.string().required("Guardian name is required"),
    dob: yup.string(),
    age: yup.string(),
    gender: yup.string().required("Gender is required"),
    occupation: yup.string(),
    annualIncome: yup.string(),
    village: yup.string().required("Village is required"),
    post: yup.string(),
    pin: yup.string(),
    mobile: yup.string().required("Mobile number is required"),
    email: yup.string(),
    pan_no: yup
      .string()
      .optional()
      .transform((value) => (value ? value.toUpperCase().trim() : value))
      .test(
        "pan-format",
        "Invalid PAN number format",
        (value) => !value || /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(value),
      )
      .test(
        "pan-or-aadhar-required",
        "PAN number is required when Aadhar is not provided",
        function (value) {
          const { aadhar_no } = this.parent;
          const hasAadhar = aadhar_no && aadhar_no.trim() !== "";
          const hasPan = value && value.trim() !== "";
          return hasAadhar || hasPan;
        },
      ),
    aadhar_no: yup
      .string()
      .optional()
      .test(
        "aadhar-format",
        "Aadhar must be 12 digits",
        (value) => !value || /^[0-9]{12}$/.test(value),
      )
      .test(
        "aadhar-or-pan-required",
        "Aadhar number is required when PAN is not provided",
        function (value) {
          const { pan_no } = this.parent;
          const hasPan = pan_no && pan_no.trim() !== "";
          const hasAadhar = value && value.trim() !== "";
          return hasPan || hasAadhar;
        },
      ),
    nominee_name: yup.string(),
    nominee_relation: yup.string(),
    nominee_mobile: yup.string(),
    bank_ifsc: yup.string(),
    bank_name: yup.string(),
    branch_name: yup.string(),
    account_no: yup.string(),
    holder_name: yup.string(),
    stateId: yup.string().required("State is required"),
    distId: yup.string().required("District is required"),
    specimage: yup.mixed(),
    memfees: yup.string(),
    paidMode: yup.string().when("memfees", {
      is: (value: string) =>
        value && !isNaN(Number(value)) && Number(value) > 0,
      then: (schema) =>
        schema.required("Payment mode is required when fees are specified"),
      otherwise: (schema) => schema.optional(),
    }),
    transNo: yup.string().when("paidMode", {
      is: "UPI",
      then: (schema) =>
        schema.required("Transaction number is required for UPI payments"),
      otherwise: (schema) => schema.optional(),
    }),
    registration_fee: yup.string(),
    share_fee: yup.string(),
    misc_fee: yup.string(),
  });

  const formMethods = useForm({
    resolver: yupResolver(formSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: {
      adm_date: "",
      branchId: "",
      introducer_code: "",
      introducer_name: "",
      introducer_Id: "",
      mem_name: "",
      guradianName: "",
      dob: "",
      age: "",
      gender: "",
      occupation: "",
      annualIncome: "",
      village: "",
      post: "",
      pin: "",
      mobile: "",
      email: "",
      pan_no: "",
      aadhar_no: "",
      nominee_name: "",
      nominee_relation: "",
      nominee_mobile: "",
      bank_ifsc: "",
      bank_name: "",
      branch_name: "",
      account_no: "",
      holder_name: "",
      stateId: "",
      distId: "",
      specimage: undefined,
      memfees: "",
      paidMode: "",
      transNo: "",
      registration_fee: "0",
      share_fee: "0",
      misc_fee: "0",
    },
  });

  // ✅ useWatch (BEST instead of watch)
  const introducerCode = useWatch({
    control: formMethods.control,
    name: "introducer_code",
  });

  const bankIfsc = useWatch({
    control: formMethods.control,
    name: "bank_ifsc",
  });

  // =========================
  // 🔍 AGENT SEARCH
  // =========================
  // useEffect(() => {
  //   if (!introducerCode || introducerCode.length < 5 || !orgBranchId) return;

  //   // ❌ prevent duplicate calls
  //   if (lastAgentCode.current === introducerCode) return;
  //   lastAgentCode.current = introducerCode;

  //   // Cancel previous request (for future API enhancement)
  //   agentController.current?.abort();
  //   agentController.current = new AbortController();

  //   const fetchAgent = async () => {
  //     try {
  //       const res = await getAgentNameApi(
  //         introducerCode,
  //         orgBranchId.toString(),
  //       );

  //       if (res?.data?.message === "Success") {
  //         formMethods.setValue(
  //           "introducer_Id",
  //           res?.data?.details?.[0]?.Assoc_Id || "",
  //         );
  //         formMethods.setValue(
  //           "introducer_name",
  //           res?.data?.details?.[0]?.Name || "",
  //         );
  //       } else {
  //         formMethods.setValue("introducer_Id", "");
  //         formMethods.setValue("introducer_name", "");
  //       }
  //     } catch (err: any) {
  //       if (err.name !== "AbortError") {
  //         console.error("Agent API error:", err);
  //       }
  //     }
  //   };

  //   fetchAgent();

  //   return () => agentController.current?.abort();
  // }, [introducerCode, orgBranchId]);

  // =========================
  // 🏦 BANK SEARCH
  // =========================
  // useEffect(() => {
  //   if (!bankIfsc || bankIfsc.length < 10) return;

  //   if (lastIfsc.current === bankIfsc) return;
  //   lastIfsc.current = bankIfsc;

  //   bankController.current?.abort();
  //   bankController.current = new AbortController();

  //   const fetchBank = async () => {
  //     try {
  //       const res = await getBankDetailsApi(bankIfsc);

  //       if (res?.status === 200) {
  //         formMethods.setValue(
  //           "bank_name",
  //           (res?.data as any)?.bank_name || "",
  //         );
  //         formMethods.setValue(
  //           "branch_name",
  //           (res?.data as any)?.branch_name || "",
  //         );
  //       }
  //     } catch (err: any) {
  //       if (err.name !== "AbortError") {
  //         console.error("Bank API error:", err);
  //       }
  //     }
  //   };

  //   fetchBank();

  //   return () => bankController.current?.abort();
  // }, [bankIfsc]);

  // API CALL FUNCTIONS FOR OTHER COMPONENTS
  const getAgentNameApiCALL = async (
    introducerCode: string,
    branchId: string,
  ) => {
    try {
      const res = await getAgentNameApi(introducerCode, branchId);
      if (res?.data?.message === "Success") {
        formMethods.setValue(
          "introducer_Id",
          res?.data?.details?.[0]?.Assoc_Id || "",
        );
        formMethods.setValue(
          "introducer_name",
          res?.data?.details?.[0]?.Name || "",
        );
      } else {
        toast.error(res?.data?.details);
        formMethods.setValue("introducer_Id", "");
        formMethods.setValue("introducer_name", "");
      }
    } catch (error) {
      console.error("Error in getAgentNameApiCALL:", error);
      formMethods.setValue("introducer_Id", "");
      formMethods.setValue("introducer_name", "");
    }
  };

  const getOperateBranchApiCALL = async (branchId: string) => {
    try {
      const res = await getOperateBranchApi(branchId);
      if (res?.status === 200) {
        dispatch(setOperateBranch(res?.data.data || res?.data.details || []));
      }
    } catch (error) {
      dispatch(setOperateBranch([]));
      console.error("Error in getOperateBranchApiCALL:", error);
    }
  };

  const getStateListApiCALL = async () => {
    try {
      const res = await getStateListApi();
      if (res?.status === 200) {
        dispatch(setStateList(res?.data?.details));
      }
    } catch (error) {
      dispatch(setStateList([]));
      console.error("Error in getStateListApiCALL:", error);
    }
  };

  const getDistListApiCALL = async () => {
    try {
      const stateId = formMethods.getValues("stateId");
      if (!stateId) {
        dispatch(setDistList([]));
        return;
      }
      const res = await getDistListApi(stateId);
      if (res?.status === 200) {
        dispatch(setDistList(res?.data.data));
      }
    } catch (error) {
      dispatch(setDistList([]));
      console.error("Error in getDistListApiCALL:", error);
    }
  };

  const getChargeDetailsApiCALL = async () => {
    try {
      const res = await getChargeDetailsApi("2");
      if (res?.status === 200) {
        dispatch(setChargeDetails(res?.data.details));
      }
    } catch (error) {
      dispatch(setChargeDetails([]));
      console.error("Error in getChargeDetailsApiCALL:", error);
    }
  };

  const getnomRelationApiCALL = async () => {
    try {
      const res = await getnomRelationApi();
      if (res?.status === 200) {
        dispatch(setNomRelation(res?.data.details));
      }
    } catch (error) {
      dispatch(setNomRelation([]));
      console.error("Error in getnomRelationApiCALL:", error);
    }
  };

  const getBankDetailsApiCALL = async (ifsc: string) => {
    const ifscCode = normalizeIfsc(ifsc);
    if (!ifscCode) return;

    if (!isValidIfsc(ifscCode)) {
      formMethods.setValue("bank_name", "");
      formMethods.setValue("branch_name", "");
      toast.error("Enter a valid 11-character IFSC code", { id: "ifsc-error" });
      return;
    }

    try {
      const res = await getBankDetailsApi(ifscCode);
      if (res?.status === 200) {
        formMethods.setValue("bank_name", (res?.data as any)?.bank_name || "");
        formMethods.setValue(
          "branch_name",
          (res?.data as any)?.branch_name || "",
        );
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Invalid IFSC code"), {
        id: "ifsc-error",
      });
      formMethods.setValue("bank_name", "");
      formMethods.setValue("branch_name", "");
    }
  };

  // =========================
  // 📝 SUBMIT
  // =========================
  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      const payload = {
        ind_id: data.introducer_Id,
        mem_name: data.mem_name,
        mob_no: data.mobile,
        branch_id: data.branchId,
        mail: data.email,
        adm_date: data.adm_date ? format(data.adm_date, "yyyy-MM-dd") : "",
        mem_fees: data.memfees,
        gur_name: data.guradianName,
        village: data.village,
        post: data.post,
        dist: data.distId,
        state: data.stateId,
        pin: data.pin,
        dob: data.dob ? format(data.dob, "yyyy-MM-dd") : "",
        age: data.age,
        gend: Number(data.gender),
        occo: data.occupation,
        ann_inc: data.annualIncome,
        pan_no: data.pan_no,
        aadh: data.aadhar_no,
        nom_name: data.nominee_name,
        nom_rel: data.nominee_relation,
        nom_mob: data.nominee_mobile,
        bank_ifsc: data.bank_ifsc,
        bank_name: data.bank_name,
        branch_name: data.branch_name,
        hold_name: data.holder_name,
        acct_no: data.account_no,
        spec_image: data.special_image,
        paid_mode: data.paidMode === "Cash" ? 1 : 2,
        ref_no: data.transNo,
      };

      const res = await addProfile(payload);

      if (res.data.message === "Error Found") {
        toast.error(res.data.details);      
        return;
      }
      setSuccessMessage(res.data.details);
      setOpenSuccessMessage(true);
      resetForm();
    } catch (error: any) {
      console.error("Error submitting form:", error);
      if (error?.response?.data?.error) {
        toast.error(error.response.data.error);
      } else if (error?.message) {
        toast.error(error.message);
      } else {
        toast.error("Failed to save member");
      }
    }finally{
      setLoading(false);
    }
  };

  const resetForm = () => {
    // Get current fee values before reset
    const currentMemfees = formMethods.getValues("memfees");
    const currentRegistrationFee = formMethods.getValues("registration_fee");
    const currentShareFee = formMethods.getValues("share_fee");
    const currentMiscFee = formMethods.getValues("misc_fee");

    formMethods.reset({
      adm_date: "",
      branchId: "",
      introducer_code: "",
      introducer_name: "",
      introducer_Id: "",
      mem_name: "",
      guradianName: "",
      dob: "",
      age: "",
      gender: "",
      occupation: "",
      annualIncome: "",
      village: "",
      post: "",
      pin: "",
      mobile: "",
      email: "",
      pan_no: "",
      aadhar_no: "",
      nominee_name: "",
      nominee_relation: "",
      nominee_mobile: "",
      bank_ifsc: "",
      bank_name: "",
      branch_name: "",
      account_no: "",
      holder_name: "",
      stateId: "",
      distId: "",
      specimage: undefined,
      registration_fee: currentRegistrationFee || "0",
      share_fee: currentShareFee || "0",
      misc_fee: currentMiscFee || "0",
      memfees: currentMemfees || "0",
      paidMode: "",
      transNo: "",
    });
  };

  return {
    formMethods,
    onSubmit,
    resetForm,
    getAgentNameApiCALL,
    getBankDetailsApiCALL,
    getOperateBranchApiCALL,
    getStateListApiCALL,
    getDistListApiCALL,
    getChargeDetailsApiCALL,
    getnomRelationApiCALL,
    orgBranchId,
    openSuccessMessage,
    setOpenSuccessMessage,
    successMessage,
    loading,
  };
};
