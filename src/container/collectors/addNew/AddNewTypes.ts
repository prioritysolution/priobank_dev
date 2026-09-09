import { Dispatch, SetStateAction } from "react";

export interface AddNewCollectorProps {
  form: any;
  onSubmit: (data: any) => void;
  resetForm: () => void;
  openSuccessMessage: boolean;
  setOpenSuccessMessage: Dispatch<SetStateAction<boolean>>;
  successMessage: string;
  showEyes: boolean;
  loading: boolean;
}
