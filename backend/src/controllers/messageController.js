const Lead = require("../models/Lead");
const Message = require("../models/Message");
const Event = require("../models/Event");
const { enqueue } = require("../services/queueService");

// Enqueue an outbound message for a lead
exports.send = async (req, res) => {
  try {
    const lead = await Lead.findById(req.body.leadId);
    if (!lead) return res.status(404).json({ message: "Lead not found" });

    const content = req.body.content || "Hello from SalesPad";

    const msg = await Message.create({
      leadId: lead._id,
      direction: "outbound",
      channel: "email",
      content,
      status: "queued",
    });

    // enqueue the send job and attach messageId to event meta
    await enqueue(
      "send_email",
      lead._id,
      async () => {
        msg.status = "sent";
        await msg.save();
      },
      { messageId: msg._id }
    );

  return res.status(200).json(msg);
  } catch (err) {
    console.error("Send message error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Simulate an inbound reply from a prospect
exports.reply = async (req, res) => {
  try {
    const { leadId, content } = req.body;
    const lead = await Lead.findById(leadId);
    if (!lead) return res.status(404).json({ message: "Lead not found" });

    const msg = await Message.create({
      leadId: lead._id,
      direction: "inbound",
      channel: "email",
      content: content || "I'm interested, tell me more",
      status: "received",
    });

    // Log an event for the reply
    await Event.create({ type: "reply_received", leadId: lead._id, status: "received", messageId: msg._id });

    // Optionally update lead status
    lead.status = "replied";
    await lead.save();

  return res.status(200).json(msg);
  } catch (err) {
    console.error("Reply handling error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
