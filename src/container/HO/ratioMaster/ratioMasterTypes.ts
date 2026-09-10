export type RatioMasterRow = {
  Ratio_Id: number;
  Rank_Id?: number | string;
  Rank_Name?: string;
  Business?: string | number;
  Achievement_Business?: string | number;
  Type?: string;
  Business_Pct?: string | number;
};

export type RatioMasterFormValues = {
  rank_id: string;
  business: string;
  achievement_business: string;
  type: string;
  business_pct: string;
};

export type RankOption = {
  Rank_Id: number | string;
  Rank_Name: string;
};
