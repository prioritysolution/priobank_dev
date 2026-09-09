// import { createSlice } from "@reduxjs/toolkit";

// const initialState = {
//   achievementData: null,
//   pagination: null,
// };

// const achievementDetailsSlice = createSlice({
//   name: "achievementDetailsSlice",
//   initialState,
//   reducers: {
//     setAchievementData: (state: any, action) => {
//       const { data, pagination } = action.payload;
      
//       // Standard Pagination: ALWAYS replace the data, never append
//       state.achievementData = data;
//       state.pagination = pagination;
//     },
//     clearAchievementData: (state) => {
//       state.achievementData = null;
//       state.pagination = null;
//     },
//   },
// });

// export const { setAchievementData, clearAchievementData } = achievementDetailsSlice.actions;
// export default achievementDetailsSlice.reducer;


import { createSlice } from "@reduxjs/toolkit";

interface AchievementDetailsState {
  achievementData: any;
}

const initialState: AchievementDetailsState = {
  achievementData: null,
};

const achievementDetailsSlice = createSlice({
  name: "achievementDetailsSlice",

  initialState,

  reducers: {
    setAchievementData: (state, action) => {
      state.achievementData = action.payload;
    },

    clearAchievementData: (state) => {
      state.achievementData = null;
    },
  },
});

export const {
  setAchievementData,
  clearAchievementData,
} = achievementDetailsSlice.actions;

export default achievementDetailsSlice.reducer;