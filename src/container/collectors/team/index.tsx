"use client";

import TeamComponent from "@/src/components/collectors/team";
import React from "react";
import { useTeamHook } from "./Hooks";

const TeamContainer = () => {
  const { form, onSubmit, loading } = useTeamHook();
  return <TeamComponent loading={loading} form={form} onSubmit={onSubmit} />;
};

export default TeamContainer;
