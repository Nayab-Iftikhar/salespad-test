import { configureStore } from "@reduxjs/toolkit";
import leadsReducer from "../features/leads/leadsSlice";

export function setupStore(preloadedState) {
  return configureStore({
    reducer: {
      leads: leadsReducer,
    },
    preloadedState,
  });
}
