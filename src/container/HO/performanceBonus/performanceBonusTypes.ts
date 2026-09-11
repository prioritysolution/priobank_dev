export type PerformanceBonusRow = {
  Id: number;
  Rank_Id?: number | string;
  Rank_Name?: string;
  Plan_Id?: number | string;
  Plan_Name?: string;
  Comm_Rate?: string | number;
  Is_Active?: number | string;
  Created_By?: number | string;
  Created_On?: string | null;
};

export type PerformanceBonusFormValues = {
  rank_id: string;
  plan_id: string;
  comm_rate: string;
};

export type RankOption = {
  Rank_Id: number | string;
  Name?: string;
  Rank_Name?: string;
  [key: string]: any;
};

export type PlanOption = {
  Plan_Id: number | string;
  Plan_Name?: string;
  [key: string]: any;
};

export type PerformanceBonusPagination = {
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
};
