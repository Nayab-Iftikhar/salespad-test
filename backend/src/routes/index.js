const router = require("express").Router();
const lead = require("../controllers/leadController");
const msg = require("../controllers/messageController");
const ai = require("../controllers/aiController");

router.post("/lead", lead.createLead);
router.get("/lead/:id", lead.getLead);

router.post("/send", msg.send);
router.post("/reply", msg.reply);
router.post("/ai/reply", ai.reply);

module.exports = router;
