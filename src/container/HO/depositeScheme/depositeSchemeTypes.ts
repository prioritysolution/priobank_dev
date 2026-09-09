export type DepositeSchemeRow = {
  Product_Id: number;
  Prod_Name: string;
  Short_Name?: string;
  RoI?: string | number;
  Min_Amount?: string | number;
  Prod_Gl?: string | null;
  Is_Active?: number | string | null;
};

export type DepositeSchemeFormValues = {
  prod_name: string;
  short_name: string;
  roi: string;
  min_amount: string;
  prod_gl: string;
  is_active: string;
};
