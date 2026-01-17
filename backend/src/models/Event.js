const mongoose = require("mongoose");

const EventSchema = new mongoose.Schema({
  type: String,
  leadId: mongoose.Schema.Types.ObjectId,
  status: String,
  messageId: mongoose.Schema.Types.ObjectId,
  meta: mongoose.Schema.Types.Mixed,
  attempts: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model("Event", EventSchema);
