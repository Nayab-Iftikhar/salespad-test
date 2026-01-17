const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema({
  leadId: mongoose.Schema.Types.ObjectId,
  direction: String,
  channel: String,
  content: String,
  status: String
}, { timestamps: true });

module.exports = mongoose.model("Message", MessageSchema);
