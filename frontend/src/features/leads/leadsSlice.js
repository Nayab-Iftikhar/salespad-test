import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../api/baseApi.js";

export const addLead = createAsyncThunk("leads/addLead", async (lead) => {
  const res = await api.post("/lead", lead);
  return res.data;
});

const initialState = {
  leads: [],
  status: "idle",
  error: null,
};

export const leadsSlice = createSlice({
  name: "leads",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(addLead.pending, (state) => { state.status = "loading"; })
      .addCase(addLead.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.leads.push(action.payload);
      })
      .addCase(addLead.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      });
  },
});

export const leadsReducer = leadsSlice.reducer;
