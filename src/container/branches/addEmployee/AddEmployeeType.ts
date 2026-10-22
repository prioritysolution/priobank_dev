import { EmployeeRow } from "@/src/components/branches/addEmployee/EmployeeTable";

export interface AddEmployeeComponentProps {
  form: any;
  handleaddEmployeeApiCall: (data: any) => void;
  handleupdateEmployeeApiCall: (data: any) => void;
  deleteEmployeeApiCall: (row: EmployeeRow) => Promise<boolean>;
}
