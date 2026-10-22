export type LoanSchemeRow = {
  Product_Id: number;
  Prod_Name: string;
  Short_Name?: string;
  RoI?: string | number;
  Max_Sanc_Amt?: string | number;
  Max_Duration?: string | number;
  Dura_Unit?: string | number;
  Loan_Type?: string | number;
  Charges_Amount?: string | number;
  Charge_Type?: string | number | null;
  Insurance_Charge?: string | number | null;
  Insurance_Charge_Type?: string | number | null;
  Per_Thousand_Charge?: string | number | null;
  Per_Hundred_Ewi?: string | number | null;
  Is_Active?: number | string | null;
};

export type LoanSchemeFormValues = {
  prod_name: string;
  short_name: string;
  roi: string;
  max_sanc_amt: string;
  max_duration: string;
  dura_unit: string;
  loan_type: string;
  charges_amount: string;
  charge_type: string;
  insurance_charge: string;
  insurance_charge_type: string;
  per_thousand_charge: string;
  is_active: string;
};

export type LoanTypeOption = {
  Opt_Code: number | string;
  Opt_Description: string;
};

export type DuraUnitOption = LoanTypeOption;

export const isWeeklyLoanType = (
  options: LoanTypeOption[],
  code?: string | number | null,
) => {
  if (code === null || code === undefined || code === "") return false;
  const match = options.find((opt) => String(opt.Opt_Code) === String(code));
  return /weekly/i.test(match?.Opt_Description ?? "");
};

export type ChargeTypeOption = LoanTypeOption;
