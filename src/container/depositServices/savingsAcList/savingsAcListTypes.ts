export type SavingsAcListRow = {
  Error_No?: number | string;
  Message?: string | null;
  Account_Id?: number;
  Account_No?: string | number;
  Ref_AcNo?: string | number | null;
  Open_Date?: string;
  Product_Id?: number;
  Prod_Name?: string;
  Short_Name?: string;
  Member_Id?: number;
  Member_Code?: string;
  Member_Name?: string;
  Member_Code_Name?: string;
  Joint_Member_Id?: number | null;
  Joint_Member_Code?: string | null;
  Joint_Member_Name?: string | null;
  Operation_Mode?: number;
  Operation_Mode_Name?: string;
  Nominee_Name?: string | null;
  Nominee_Age?: number | string | null;
  Nominee_Relation?: number | string | null;
  Nominee_Address?: string | null;
  Has_Specimen?: boolean | number | string | null;
  Cur_Balance?: string | number;
  Branch_Id?: number;
  Ac_Status?: number;
};

export type SavingsAcHolderType = "" | "single" | "joint";

export type SavingsAcListFilterValues = {
  search: string;
  productId: string | number;
  holderType: SavingsAcHolderType;
  fromDate: Date | null;
  toDate: Date | null;
};

export type SavingsAcProductOption = {
  Id: string | number;
  Option_Value: string;
};
