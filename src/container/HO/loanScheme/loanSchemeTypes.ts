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
  is_active: string;
};

export type LoanTypeOption = {
  Opt_Code: number | string;
  Opt_Description: string;
};

export type DuraUnitOption = LoanTypeOption;

export type ChargeTypeOption = LoanTypeOption;
