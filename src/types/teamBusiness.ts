// ─────────────────────────────────────────────────────────────────────────────
// Team Business — domain types
// ─────────────────────────────────────────────────────────────────────────────

export interface BusinessSummaryItem {
  plan_name: string;
  amount: number | string;
  plan_id?: number;
  plan_type?: string;
  commission?: number | string;
}

export interface BusinessDetail {
  plan_name: string;
  trans_date: string | null | undefined;
  policy_no: string;
  member_name: string;
  amount: number | string;
  commission?: number | string;
  plan_id?: number;
  plan_type?: string;
}

/** A single node in the hierarchical agent tree returned by the API. */
export interface AgentNode {
  assoc_id: number;
  agent_code: string;
  name: string;
  rank: string;
  self_business: number | string;
  team_business: number | string;
  grand_total?: number | string;
  self_business_summary?: BusinessSummaryItem[];
  team_business_summary?: BusinessSummaryItem[];
  business_details?: BusinessDetail[];
  children?: AgentNode[];
}

/**
 * A flattened representation of an AgentNode — children are stripped and a
 * `level` field is added to indicate tree depth.
 */
export interface FlatAgent extends Omit<AgentNode, "children"> {
  level: number;
}
