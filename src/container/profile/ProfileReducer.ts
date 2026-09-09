import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  profileData: null,
};

const ProfileSlice = createSlice({
  name: "Profile",
  initialState,
  reducers: {
    setProfileData: (state, action) => {
      state.profileData = action.payload;
    },
    clearProfileData: (state) => {
      state.profileData = null;
    },
  },
});

export const { setProfileData, clearProfileData } = ProfileSlice.actions;
export default ProfileSlice.reducer;
