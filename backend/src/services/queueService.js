const Event = require("../models/Event");

const queue = [];
const MAX_RETRIES = 3;

let queueInterval; // store interval ID

async function processQueue() {
  if (!queue.length) return;

  const job = queue.shift();
  job.attempts = job.attempts || 0;
  job.attempts++;

  // mark running
  job.event.status = "running";
  job.event.attempts = job.attempts;
  await job.event.save();

  try {
    // support async handlers
    await Promise.resolve(job.handler());
    job.event.status = "success";
    job.event.attempts = job.attempts;
    await job.event.save();
  } catch (err) {
    // retry with simple backoff
    if (job.attempts < MAX_RETRIES) {
      job.event.status = "retrying";
      job.event.attempts = job.attempts;
      await job.event.save();
      const backoffMs = 1000 * job.attempts; // simple linear backoff
      setTimeout(() => queue.push(job), backoffMs);
    } else {
      job.event.status = "failed";
      job.event.attempts = job.attempts;
      await job.event.save();
      console.error("Job failed after retries", job.event._id, err && err.message);
    }
  }
}

// Start the queue interval
function startQueue() {
  if (!queueInterval) {
    queueInterval = setInterval(() => {
      // run but ignore top-level errors
      processQueue().catch((err) => console.error("Queue processing error", err));
    }, 500);
  }
}

// Stop the queue interval
function stopQueue() {
  if (queueInterval) {
    clearInterval(queueInterval);
    queueInterval = null;
  }
}

// enqueue(type, leadId, handler, meta = {})
// meta can include messageId or other information to store on the Event
async function enqueue(type, leadId, handler, meta = {}) {
  const payload = { type, leadId, status: "queued", attempts: 0, ...meta };
  const event = await Event.create(payload);
  queue.push({ handler, event, attempts: 0 });
  return event;
}

// Export functions
module.exports = {
  enqueue,
  startQueue,
  stopQueue,
};
