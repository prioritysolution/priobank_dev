interface dataType {
  status: boolean;
  message: string;
  token?: any;
  loginbutton?: string;

  data?: any;
  Data?: any;
  error?: string;
  details?: any;
  org_id?: any;
  org_Name?: any;
  org_Add?: any;
  org_mob?: any;
  org_reg?: any;
  org_reg_date?: any;
  fin_start?: any;
  fin_end?: any;
  fin_id?: any;
  Is_Man?: any;
  Org_Logo?: any;
  Unit_Id?: any;
  pagination?: any;
  month?: number;
  rent?: number;
  last_line_no?: any;
  last_trans_sl?: any;
  last_trans_date?: any;
}

// Define the return type based on the expected response structure
export interface ApiResponse {
  status: number;
  data: dataType;
}
