const mongoose = require("mongoose");

const LeadSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  status: { type: String, default: "new" }
}, { timestamps: true });

module.exports = mongoose.model("Lead", LeadSchema);
