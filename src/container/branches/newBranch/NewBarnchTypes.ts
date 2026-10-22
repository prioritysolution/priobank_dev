import { BranchRow } from "@/src/components/branches/newBranch/BranchTable";

export interface NewBranchTypes {
  form: any;
  hendeladdBranchApiCall: (data: any) => Promise<void>;
  hendelupdateBranchApiCall: (data: any) => Promise<void>;
  getDistListApiCall: (stateId: string) => Promise<void>;
  deleteBranchApiCall: (row: BranchRow) => Promise<boolean>;
}
// branches/newBranch
