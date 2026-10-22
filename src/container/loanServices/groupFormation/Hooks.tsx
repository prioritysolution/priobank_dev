"use client";

import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { format } from "date-fns";
import getCookieData from "@/src/utils/getCookieData";
import { getApiErrorMessage } from "@/src/utils/getApiErrorMessage";

import {
  deleteLoanGroupApi,
  formLoanGroupApi,
  getLoanGroupApi,
  getMemberInfoApi,
} from "./GroupFormationApi";
import {
  addGroupMember,
  removeGroupMember,
  clearGroupMembers,
  clearGroupFormationData,
  setGroupList,
  setListLoading,
  type GroupMember,
  type LoanGroupRow,
} from "./GroupFormationReducer";

const defaultValues = {
  formation_date: "",
  group_name: "",
  member_no: "",
  sanc_date: "",
  search_appl_no: "",
};

const toNumberOrNull = (value: any) => {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

export const useGroupFormationHook = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [gridLoading, setGridLoading] = useState(false);
  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  const [openSuccessMessage, setOpenSuccessMessage] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [viewOpen, setViewOpen] = useState(false);
  const [viewGroup, setViewGroup] = useState<LoanGroupRow | null>(null);
  const [viewMembers, setViewMembers] = useState<any[]>([]);
  const [viewLoading, setViewLoading] = useState(false);

  const groupMembers = useSelector(
    (state: any) => state.loanGroupFormationSlice?.groupMembers || [],
  );
  const groupList = useSelector(
    (state: any) => state.loanGroupFormationSlice?.groupList || [],
  );
  const listLoading = useSelector(
    (state: any) => state.loanGroupFormationSlice?.listLoading || false,
  );

  const loadGroupList = async () => {
    try {
      dispatch(setListLoading(true));
      const res = await getLoanGroupApi();
      if (res?.status === 200) {
        dispatch(setGroupList(res.data?.details || []));
      } else {
        dispatch(setGroupList([]));
      }
    } catch (error: any) {
      dispatch(setGroupList([]));
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Failed to load loan groups",
      );
    } finally {
      dispatch(setListLoading(false));
    }
  };

  useEffect(() => {
    let cancelled = false;

    if (typeof window !== "undefined") {
      setOrgBranchId(getCookieData<number | null>("PrioBankBranchId"));
    }

    const load = async () => {
      try {
        dispatch(setListLoading(true));
        const res = await getLoanGroupApi();
        if (cancelled) return;
        if (res?.status === 200) {
          dispatch(setGroupList(res.data?.details || []));
        } else {
          dispatch(setGroupList([]));
        }
      } catch (error: any) {
        if (cancelled) return;
        dispatch(setGroupList([]));
        toast.error(
          error?.response?.data?.details ||
            error?.response?.data?.message ||
            "Failed to load loan groups",
        );
      } finally {
        if (!cancelled) dispatch(setListLoading(false));
      }
    };

    load();

    return () => {
      cancelled = true;
      dispatch(clearGroupFormationData());
    };
  }, [dispatch]);

  const formSchema = yup.object({
    formation_date: yup.mixed().required("Formation date is required"),
    group_name: yup.string().required("New group name is required"),
    member_no: yup
      .string()
      .required("Member no. is required")
      .matches(/^\d+$/, "Member no. must be a number"),
    sanc_date: yup.mixed().required("Sanctioned date is required"),
    search_appl_no: yup.string().notRequired(),
  });

  const form = useForm<any>({
    resolver: yupResolver(formSchema),
    defaultValues,
  });

  const formatDate = (value: any) => {
    if (!value) return "";
    if (value instanceof Date) return format(value, "yyyy-MM-dd");
    return format(new Date(value), "yyyy-MM-dd");
  };

  const formatDisplayDate = (value: any) => {
    if (!value) return "—";
    try {
      return format(new Date(value), "dd-MM-yyyy");
    } catch {
      return String(value);
    }
  };

  const canAddMore = () => {
    const expectedCount = Number(form.getValues("member_no") || 0);
    if (expectedCount > 0 && groupMembers.length >= expectedCount) {
      toast.error(
        `Member no. is ${expectedCount}. Cannot add more members.`,
      );
      return false;
    }
    return true;
  };

  const addMemberToGrid = (payload: GroupMember) => {
    if (
      groupMembers.some(
        (m: any) =>
          String(m.appl_no).toLowerCase() ===
            String(payload.appl_no).toLowerCase() ||
          (payload.member_code &&
            String(m.member_code || "").toLowerCase() ===
              String(payload.member_code).toLowerCase()),
      )
    ) {
      toast.error("Member already added to the group");
      return false;
    }
    if (!canAddMore()) return false;

    dispatch(addGroupMember(payload));
    form.setValue("search_appl_no", "");
    toast.success("Added to group");
    return true;
  };

  // Member No. is filled via SearchMember dialog; user clicks Add to load details.
  const handleAddApplicationToGrid = async () => {
    const memberCode = String(form.getValues("search_appl_no") || "").trim();
    if (!memberCode) {
      toast.error("Please enter a member number");
      return;
    }

    if (
      groupMembers.some(
        (m: any) =>
          String(m.appl_no).toLowerCase() === memberCode.toLowerCase() ||
          String(m.member_code || "").toLowerCase() === memberCode.toLowerCase(),
      )
    ) {
      toast.error("Member already added to the group");
      return;
    }
    if (!canAddMore()) return;

    setGridLoading(true);
    try {
      const res = await getMemberInfoApi(memberCode);
      const message = res?.data?.message;
      const details = res?.data?.details;
      const row = Array.isArray(details) ? details[0] : details;

      const isSuccess =
        res?.status === 200 &&
        (message === "Success" || message === "Data Found") &&
        row &&
        typeof row === "object" &&
        (row.Error_No === 0 ||
          row.Error_No === "0" ||
          row.Error_No == null);

      if (isSuccess) {
        const code = String(row.Member_Code || memberCode).trim();
        addMemberToGrid({
          appl_no: code,
          member_code: code,
          member_id: toNumberOrNull(row.Assoc_Id),
          member_name: row.Name || "—",
          guardian_name: row.Guardian_Name || "—",
          address: row.Address || "—",
          dob: formatDisplayDate(row.DoB || ""),
          age: row.Age ?? "—",
          mobile: row.Mobile || "—",
          ref_code: row.Ref_Code || "—",
          ref_name: row.Ref_Name || "—",
          rank_name: row.Rank_Name || "—",
          ref_id: toNumberOrNull(row.Ref_Id),
          sanc_amount: 0,
        });
      } else {
        toast.error(
          typeof details === "string"
            ? details
            : row?.Message || message || "Member not found",
        );
      }
    } catch (error: any) {
      toast.error(
        error?.response?.data?.details || "Failed to fetch member details",
      );
    } finally {
      setGridLoading(false);
    }
  };

  const handleRemoveFromGrid = (appl_no: string) => {
    dispatch(removeGroupMember(appl_no));
  };

  const resetForm = () => {
    form.reset(defaultValues);
    dispatch(clearGroupMembers());
  };

  const openGroupView = async (row: LoanGroupRow) => {
    setViewGroup(row);
    setViewOpen(true);

    const rowMembers = Array.isArray(row.Members) ? row.Members : [];
    if (rowMembers.length > 0) {
      setViewMembers(rowMembers);
      return;
    }

    setViewMembers([]);
    setViewLoading(true);
    try {
      const groupId = String(row.Group_Id);
      const res = await getLoanGroupApi(groupId);
      const message = res?.data?.message;
      const details = res?.data?.details;
      const list = Array.isArray(details)
        ? details
        : details && typeof details === "object"
          ? [details]
          : [];
      const group = list.find((g: any) => String(g.Group_Id) === groupId);

      if (
        res?.status === 200 &&
        (message === "Data Found" || message === "Success") &&
        group
      ) {
        setViewGroup({ ...row, ...group });
        setViewMembers(Array.isArray(group.Members) ? group.Members : []);
      } else {
        toast.error(
          typeof details === "string" ? details : "Group details not found",
        );
      }
    } catch (error: any) {
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Failed to load group details",
      );
    } finally {
      setViewLoading(false);
    }
  };

  const closeGroupView = () => {
    setViewOpen(false);
    setViewGroup(null);
    setViewMembers([]);
  };

  const onSubmit = async (data: any) => {
    if (!orgBranchId) {
      toast.error("Branch not found. Please login again.");
      return false;
    }
    if (groupMembers.length === 0) {
      toast.error("Please add at least one member to the group");
      return false;
    }

    const memberNo = Number(data.member_no);
    if (groupMembers.length !== memberNo) {
      toast.error(
        `Member no. is ${memberNo} but ${groupMembers.length} member(s) added`,
      );
      return false;
    }

    const payload = {
      formation_date: formatDate(data.formation_date),
      group_name: data.group_name,
      member_no: memberNo,
      sanc_date: formatDate(data.sanc_date),
      members: groupMembers.map((m: any) => ({
        member_id: m.member_id ?? null,
        member_code: m.member_code || m.appl_no,
        appl_no: String(m.appl_no),
        sanc_amount: Number(m.sanc_amount || 0),
      })),
      branch_id: Number(orgBranchId),
    };

    setLoading(true);
    try {
      const res = await formLoanGroupApi(payload);
      const responseData = res?.data as any;

      if (res?.status === 200 && responseData?.message === "Success") {
        const details =
          responseData.details ||
          `Group formed successfully. Group Code is ${responseData.group_code ?? ""}`;
        setSuccessMessage(
          typeof details === "string" ? details : JSON.stringify(details),
        );
        setOpenSuccessMessage(true);
        resetForm();
        await loadGroupList();
        return true;
      }

      toast.error(responseData?.details || "Failed to form group");
      return false;
    } catch (error: any) {
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Something went wrong",
      );
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteLoanGroupApiCall = async (row: LoanGroupRow): Promise<boolean> => {
    try {
      const res = await deleteLoanGroupApi(row.Group_Id);
      if (res?.status === 200) {
        toast.success(res?.data?.message || "Group deleted successfully");
        loadGroupList();
        return true;
      }
      return false;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete group"));
      return false;
    }
  };

  return {
    form,
    onSubmit,
    resetForm,
    loading,
    gridLoading,
    groupMembers,
    groupList,
    listLoading,
    handleAddApplicationToGrid,
    handleRemoveFromGrid,
    openSuccessMessage,
    setOpenSuccessMessage,
    successMessage,
    viewOpen,
    viewGroup,
    viewMembers,
    viewLoading,
    openGroupView,
    closeGroupView,
    deleteLoanGroupApiCall,
  };
};
