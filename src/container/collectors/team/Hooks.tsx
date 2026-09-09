"use client";

import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch } from "react-redux";
import { getDownLineChainApi } from "./TeamApi";
import { setTeamData } from "./TeamReducer";
import { useState } from "react";

export const useTeamHook = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);

  const formSchema = yup.object({
    agentCode: yup.string().required("Agent Code is Required"),
  });
  const form = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      agentCode: "",
    },
  });

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      const res = await getDownLineChainApi(data.agentCode);
      if (
        res?.data?.message === "Success" &&
        res?.data?.data &&
        res.data.data.length > 0
      ) {
        dispatch(setTeamData(res.data.data[0]));
      } else {
        dispatch(setTeamData(null));
      }
    } catch (error) {
      console.log("error=", error);
      dispatch(setTeamData(null));
    } finally {
      setLoading(false);
    }
  };

  return {
    form,
    onSubmit,
    loading,
  };
};
