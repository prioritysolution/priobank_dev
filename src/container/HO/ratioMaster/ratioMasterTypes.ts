export type RatioMasterRow = {
  Ratio_Id: number;
  Rank_Name?: string;
  Business?: string | number;
  Business_From?: string | number;
  Business_To?: string | number;
  Achievement_Business?: string | number;
  Achv_Business?: string | number;
  Self_Business_Pct?: string | number;
  Team_Business_Pct?: string | number;
  Is_Active?: number | string;
};

export type RatioMasterFormValues = {
  rank_name: string;
  business_from: string;
  business_to: string;
  achievement_business: string;
  self_business_pct: string;
  team_business_pct: string;
};
