"use client";

import EditRankComponent from "@/src/components/collectors/editRank";
import { useEditRankHooks } from "./Hooks";

const EditRankContainer = () => {
  const { form, onSubmit } = useEditRankHooks();

  return <EditRankComponent form={form} handleSubmit={onSubmit} />;
};

export default EditRankContainer;
