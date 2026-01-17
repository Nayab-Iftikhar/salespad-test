const Message = require("../models/Message");
const Lead = require("../models/Lead");
const { enqueue } = require("../services/queueService");

// Very small mock AI generator. Replaceable with real API call.
function generateAIReply(inboundText, lead) {
  const name = lead && lead.name ? lead.name.split(" ")[0] : "there";
  return `Hi ${name}, Thanks for the note. I'd be happy to chat — when works for you?`;
}

exports.reply = async (req, res) => {
  try {
    const { leadId, prompt } = req.body;
    const lead = await Lead.findById(leadId);
    if (!lead) return res.status(404).json({ message: "Lead not found" });

    // generate reply (mock)
    const content = generateAIReply(prompt || "", lead);

    const msg = await Message.create({
      leadId: lead._id,
      direction: "outbound",
      channel: "email",
      content,
      status: "queued",
    });

    // enqueue AI send job
    await enqueue(
      "ai_reply",
      lead._id,
      async () => {
        msg.status = "sent";
        await msg.save();
        // mark lead as contacted/ai_replied
        lead.status = "ai_replied";
        await lead.save();
      },
      { messageId: msg._id }
    );

  return res.status(200).json(msg);
  } catch (err) {
    console.error("AI reply error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
