import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  productList: [] as Array<{
    Product_Id: number;
    Prod_Name: string;
    Short_Name?: string;
    RoI?: string;
    Min_Amount?: string;
    Prod_Gl?: string | null;
  }>,
  relationList: [] as Array<{ Id: string | number; Option_Value: string }>,
  operationModeList: [] as Array<{
    Id: string | number;
    Opt_Code: number;
    Option_Value: string;
  }>,
  paymentModeList: [] as Array<{
    Opt_Code: number;
    Opt_Description: string;
  }>,
  loading: false,
};

const openSavingsAcSlice = createSlice({
  name: "openSavingsAcSlice",
  initialState,
  reducers: {
    setProductList: (state, action) => {
      state.productList = action.payload;
    },
    setRelationList: (state, action) => {
      state.relationList = action.payload;
    },
    setOperationModeList: (state, action) => {
      state.operationModeList = action.payload;
    },
    setPaymentModeList: (state, action) => {
      state.paymentModeList = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
  },
});

export const {
  setProductList,
  setRelationList,
  setOperationModeList,
  setPaymentModeList,
  setLoading,
} = openSavingsAcSlice.actions;

export default openSavingsAcSlice.reducer;
