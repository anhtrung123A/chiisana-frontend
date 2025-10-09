import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

interface User {
  id: number;
  full_name: string;
  email: string;
  token: string;
  line_user_id: string
}

interface UserState {
  currentUser: User | null;
}

const initialState: UserState = {
  currentUser: JSON.parse(localStorage.getItem("user") || "null"),
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User>) => {
      state.currentUser = action.payload;
      localStorage.setItem("user", JSON.stringify(action.payload)); // ✅ persist
    },
    clearUser: (state) => {
      state.currentUser = null;
      localStorage.removeItem("user");
    },
  },
});

export const { setUser, clearUser } = userSlice.actions;
export default userSlice.reducer;
