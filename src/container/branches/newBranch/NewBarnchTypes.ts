export interface NewBranchTypes {
  form: any;
  hendeladdBranchApiCall: (data: any) => Promise<void>;
  hendelupdateBranchApiCall: (data: any) => Promise<void>;
  getDistListApiCall: (stateId: string) => Promise<void>;
}
// branches/newBranch
