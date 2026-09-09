import { createSlice } from "@reduxjs/toolkit";

interface AddEmployeeState {
  employeeList: any[];
  OperateBranch: any[];
}

const initialState: AddEmployeeState = {
  employeeList: [],
  OperateBranch: [],
};

const addEmployeeSlice = createSlice({
  name: "addEmployee",
  initialState,
  reducers: {
    setEmployeeList: (state, action) => {
      state.employeeList = action.payload;
    },
    setOperateBranch: (state, action) => {
      state.OperateBranch = action.payload;
    },
  },
});

export const { setEmployeeList, setOperateBranch } = addEmployeeSlice.actions;
export default addEmployeeSlice.reducer;
