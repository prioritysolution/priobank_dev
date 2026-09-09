"use client";

import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Printer } from "lucide-react";

import {
  PageHeader,
  PageSection,
  PageShell,
  PageShellContent,
} from "@/src/components/shared";

import { Button } from "@/src/components/ui/button";

import PreviewReport from "./PreviewReport";
import AchievementSearchForm from "./components/AchievementSearchForm";
import AchievementOverview from "./components/AchievementOverview";
import VolumeBreakdown from "./components/VolumeBreakdown";
import AchievementAgentTable from "./components/AchievementAgentTable";
import AchievementEligibility from "./components/AchievementEligibility";
import {
  AchievementEmpty,
  AchievementLoading,
} from "./components/AchievementStatus";

interface AchievementDetailsProps {
  form: any;
  onSubmit: (...args: any[]) => any;
  loading: boolean;
  resetForm: () => void;
}

export default function AchievementDetailsComponent({
  form,
  onSubmit,
  loading,
  resetForm,
}: AchievementDetailsProps) {
  const [onOpenModal, setonOpenModal] =
    useState(false);

  const [printReportOpen, setPrintReportOpen] =
    useState(false);

  const achievementData = useSelector(
    (state: any) =>
      state.achievementDetailsSlice?.achievementData,
  );

  const overview =
    achievementData?.overview ?? null;

  const agents = Array.isArray(
    achievementData?.agents,
  )
    ? achievementData.agents
    : [];

  const isEligible =
    Number(overview?.Is_Eligible) === 1;

  const isBranchOverview =
    !achievementData?.agent_code;

  return (
    <PageShell className="min-w-0 max-w-full overflow-hidden">
      {/* =====================================================
          PAGE HEADER
      ===================================================== */}

      <PageHeader
        // eyebrow="Collectors Management"
        title="Achievement Details"
        description="View achievement performance, 60-40 eligibility and downline business details."
        action={
          <Button
            type="button"
            variant="outline"
            size="default"
            onClick={() =>
              setPrintReportOpen(true)
            }
            disabled={!achievementData}
          >
            <Printer />
            <span className="hidden sm:inline">
              Print Report
            </span>
          </Button>
        }
      />

      {/* =====================================================
          PAGE CONTENT
      ===================================================== */}

      <PageShellContent className="min-w-0 max-w-full overflow-x-hidden">
        {/* SEARCH / FILTER */}
        <PageSection
          title="Achievement Filters"
          description="Select an agent and reporting period."
          padding="md"
          className="min-w-0 max-w-full"
        >
          <AchievementSearchForm
            form={form}
            onSubmit={onSubmit}
            loading={loading}
            resetForm={resetForm}
            onOpenModal={onOpenModal}
            setonOpenModal={setonOpenModal}
          />
        </PageSection>

        {/* LOADING */}
        {loading && (
          <AchievementLoading />
        )}

        {/* EMPTY */}
        {!loading &&
          !achievementData && (
            <AchievementEmpty />
          )}

        {/* DATA */}
        {!loading &&
          achievementData &&
          overview && (
            <div className="flex min-w-0 flex-col gap-4 pb-4 sm:gap-5">
              {/* OVERVIEW */}
              <PageSection
                title="Achievement Overview"
                description="Key performance and eligibility summary."
                padding="md"
                className="min-w-0 max-w-full"
              >
                <AchievementOverview
                  overview={overview}
                  isEligible={isEligible}
                />
              </PageSection>

              {/* 60-40 BREAKDOWN */}
              <PageSection
                title="60-40 Volume Breakdown"
                description="Maximum single-leg contribution against the 60% limit."
                padding="md"
                className="min-w-0 max-w-full"
              >
                <VolumeBreakdown
                  overview={overview}
                  isEligible={isEligible}
                />
              </PageSection>

              {/* AGENT TABLE */}
              <PageSection
                title={
                  isBranchOverview
                    ? "Branch Agents"
                    : "Downline Agents"
                }
                description={
                  isBranchOverview
                    ? "Agent-wise achievement and business information."
                    : "Downline agent achievement and business information."
                }
                padding="none"
                className="min-w-0 max-w-full"
                contentClassName="min-w-0 max-w-full"
              >
                <div className="min-w-0 w-full max-w-full overflow-x-auto">
                  <AchievementAgentTable
                    agents={agents}
                    fromDate={
                      achievementData?.from_date
                    }
                    toDate={
                      achievementData?.to_date
                    }
                    isBranchOverview={
                      isBranchOverview
                    }
                  />
                </div>
              </PageSection>

              {/* ELIGIBILITY */}
              <PageSection
                title="Eligibility Status"
                description="Current achievement eligibility based on volume rules."
                padding="md"
                className="min-w-0 max-w-full"
              >
                <AchievementEligibility
                  overview={overview}
                  isEligible={isEligible}
                />
              </PageSection>
            </div>
          )}
      </PageShellContent>

      {/* =====================================================
          PRINT PREVIEW
      ===================================================== */}

      <PreviewReport
        openDialog={printReportOpen}
        setOpenDialog={setPrintReportOpen}
        achievementData={achievementData}
      />
    </PageShell>
  );
}