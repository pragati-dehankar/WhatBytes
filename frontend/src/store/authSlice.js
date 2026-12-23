import { createSlice } from '@reduxjs/toolkit';

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    ready: false,
  },
  reducers: {
    setUser(state, action) {
      state.user = action.payload;
      state.ready = true;
    },
  },
});

export const { setUser } = authSlice.actions;
export default authSlice.reducer;
