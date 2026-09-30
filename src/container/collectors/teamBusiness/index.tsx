"use client";

import React from "react";

import TeamBusinessComponent from "@/src/components/collectors/teamBusiness";

import {
  useTeamBusinessHook,
} from "./Hooks";

const TeamBusinessContainer = () => {
  const {
    form,
    onSubmit,
    loading,
    detailsLoading,
    loadAgentBusiness,
    handleAgentSelect,
  } = useTeamBusinessHook();

  return (
    <TeamBusinessComponent
      form={form}
      onSubmit={onSubmit}
      loading={loading}
      detailsLoading={detailsLoading}
      loadAgentBusiness={loadAgentBusiness}
      onAgentSelect={handleAgentSelect}
    />
  );
};

export default TeamBusinessContainer;
