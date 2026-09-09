import { Dispatch, SetStateAction } from "react";

export interface AddNewProps {
  form: any;
  onSubmit: (data: any) => void;
  resetForm: () => void;
  openSuccessMessage: boolean;
  setOpenSuccessMessage: Dispatch<SetStateAction<boolean>>;
  successMessage: string;
  loading: boolean;
}
