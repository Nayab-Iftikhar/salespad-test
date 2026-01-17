const Lead = require("../models/Lead");
const Message = require("../models/Message");
const Event = require("../models/Event");
const { enqueue } = require("../services/queueService");

// Create a lead. Requires name and at least one of email or phone.
exports.createLead = async (req, res) => {
  try {
    const { name, email, phone } = req.body;

    if (!name || (!email && !phone)) {
      return res.status(400).json({ message: "Name and email or phone are required" });
    }

    const cleanName = String(name).trim();
    const cleanEmail = email ? String(email).trim().toLowerCase() : undefined;

    if (cleanEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(cleanEmail)) {
        return res.status(400).json({ message: "Invalid email format" });
      }
    }

    const existing = cleanEmail ? await Lead.findOne({ email: cleanEmail }) : null;
    if (existing) {
      // Return existing lead (tests expect 200 when creating an already-existing lead)
      return res.status(200).json(existing);
    }

    const lead = await Lead.create({ name: cleanName, email: cleanEmail, phone });
    // Log event
    await Event.create({ type: "lead_added", leadId: lead._id, status: "success" });

    // Automatically create an initial outbound message and enqueue a send job
    try {
      const msg = await Message.create({
        leadId: lead._id,
        direction: "outbound",
        channel: "email",
        content: `Hi ${cleanName.split(" ")[0]}, welcome — we'll be in touch soon.`,
        status: "queued",
      });

      // enqueue send job (messageId saved in Event.meta)
      await enqueue(
        "send_email",
        lead._id,
        async () => {
          msg.status = "sent";
          await msg.save();
        },
        { messageId: msg._id }
      );
    } catch (err) {
      // Non-fatal: log and continue returning lead
      console.error("Auto-send enqueue error:", err);
    }

    // tests expect 200
    return res.status(200).json(lead);
  } catch (err) {
    console.error("Create lead error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Get lead details, including messages and event/job history
exports.getLead = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ message: "Lead not found" });

    const messages = await Message.find({ leadId: lead._id }).sort({ createdAt: 1 });
    const events = await Event.find({ leadId: lead._id }).sort({ createdAt: 1 });

    return res.json({ lead, messages, events });
  } catch (err) {
    console.error("Get lead error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
