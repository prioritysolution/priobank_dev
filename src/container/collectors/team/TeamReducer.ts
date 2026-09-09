import { createSlice } from "@reduxjs/toolkit";

export interface TeamNode {
  assoc_id: number;
  ref_id: number;
  agent_code: string;
  name: string;
  rank: string;
  direct_member_count: number;
  team_member_count: number;
  children?: TeamNode[];
}

interface TeamState {
  teamData: TeamNode | null;
}

const initialState: TeamState = {
  teamData: null,
};

const TeamSlice = createSlice({
  name: "teamSlice",
  initialState,
  reducers: {
    setTeamData: (state: TeamState, action) => {
      state.teamData = action.payload;
    },
    clearTeamData: (state: TeamState) => {
      state.teamData = null;
    },
  },
});

export const { setTeamData, clearTeamData } = TeamSlice.actions;
export default TeamSlice.reducer;
