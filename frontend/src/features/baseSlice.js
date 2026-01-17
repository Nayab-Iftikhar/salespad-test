import { createSlice } from "@reduxjs/toolkit";

export const createBaseSlice = ({ name, asyncThunk }) => {
  const slice = createSlice({
    name,
    initialState: { items: [], status: "idle", error: null },
    reducers: {},
    extraReducers: (builder) => {
      builder.addCase(asyncThunk.fulfilled, (state, action) => {
        state.items.push(action.payload);
      });
    },
  });

  return slice;
};
