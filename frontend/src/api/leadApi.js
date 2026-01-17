import { api } from "./baseApi";

export const createLead = async (lead) => {
  return await api.post("/lead", lead);
};

export const getLeads = async () => {
  return await api.get("/leads");
};

export const sendReply = async (leadId, message) => {
  return await api.post("/reply", { leadId, message });
};

export const generateAIReply = async (leadId) => {
  return await api.post("/ai/reply", { leadId });
};
