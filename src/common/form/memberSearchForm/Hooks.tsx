"use client";

import getCookieData from "@/src/utils/getCookieData";
import { yupResolver } from "@hookform/resolvers/yup";
import { useCallback, useEffect, useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import * as yup from "yup";
import { searchMemberApi } from "./MemberSearchFormApi";
import { setMemberList, setPagination } from "./MemberSearchFormReducer";

export const useMemberSearchForm = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);

  const formSchema = yup.object({
    keyword: yup.string(),
  });

  const form = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      keyword: "",
    },
  });

  const searchMemberApiCall = async (keyword: string, page_no: string) => {
    setLoading(true);
    try {
      const res = await searchMemberApi(keyword, page_no);
      if (res.status === 200) {
        dispatch(setMemberList(res.data.data));
        dispatch(setPagination(res.data.pagination));
      }
    } catch (error) {
      dispatch(setMemberList([]));
      dispatch(setPagination(null));
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = useCallback(
    (data: any, currentPage: string = "1") => {
      console.log("onSubmit=", data);

      try {
        searchMemberApiCall(data.keyword, currentPage);
      } catch (error) {
        console.error("Error in onSubmit:", error);
      }
    },
    [searchMemberApiCall],
  );

  return {
    form,
    loading,
    searchMemberApiCall,
    onSubmit,
  };
};
