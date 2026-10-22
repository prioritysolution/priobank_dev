import { DesignationRow } from "@/src/components/branches/designation/DesignationTable";

export interface DesignationComponentProps {
  form: any;
  handeladdNewDegApiCall: (data: any) => void;
  handelupdateDegApiCall: (data: any) => void;
  deleteDegApiCall: (row: DesignationRow) => Promise<boolean>;
}
