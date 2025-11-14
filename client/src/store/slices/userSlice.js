import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  token: localStorage.getItem("token") || null,
  user: JSON.parse(localStorage.getItem("user") || "null"),
  checkTokenLoading: false, // folosit de useCheckToken
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setToken: (state, action) => {
      state.token = action.payload;

      if (action.payload) {
        // dacă avem token -> salvăm
        localStorage.setItem("token", action.payload);
      } else {
        // dacă e null/undefined -> ștergem
        localStorage.removeItem("token");
      }
    },
    setUser: (state, action) => {
      state.user = action.payload;

      if (action.payload) {
        localStorage.setItem("user", JSON.stringify(action.payload));
      } else {
        localStorage.removeItem("user");
      }
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
      state.checkTokenLoading = false;
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    },
    setCheckTokenLoading: (state, action) => {
      state.checkTokenLoading = action.payload;
    },
  },
});

export const {
  setToken,
  setUser,
  logout,
  setCheckTokenLoading,
} = userSlice.actions;

export default userSlice.reducer;
