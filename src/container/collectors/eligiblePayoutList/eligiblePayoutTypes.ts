export type EligiblePayoutStatus = "generated" | "eligible" | "not_eligible";

export type EligiblePayoutRow = {
  key: string;
  agentId: string;
  agentCode: string;
  name: string;
  rankName: string;
  selfBusiness: number;
  teamBusiness: number;
  totalBusiness: number;
  groupVolume: number;
  maxLegVolume: number | null;
  maxLegPercentage: number | null;
  otherLegsPercentage: number | null;
  commRate: number;
  commissionAmount: number;
  status: EligiblePayoutStatus;
  reason: string;
  payId: string;
};

export type EligiblePayoutFilterValues = {
  branchId: string;
  forMonth: string | number;
  forYear: string | number;
  search: string;
};

export type GenerateCommissionFormValues = {
  transDate: Date;
  remarks: string;
};

export type EligiblePayoutTab = "all" | EligiblePayoutStatus;
