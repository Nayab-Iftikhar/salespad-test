const request = require("supertest");
const app = require("../app");
const mongoose = require("mongoose");
const Lead = require("../models/Lead");
const Message = require("../models/Message");

describe("SalesPad Flow", () => {
  let leadId;
  jest.setTimeout(30000);

  // Connect to MongoDB before tests
  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URL, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    });
  });

  // Disconnect after all tests
  afterAll(async () => {
    await mongoose.connection.close(true);
  });

  it("should create a new lead", async () => {
    const res = await request(app)
      .post("/lead")
      .send({ name: "John Doe", email: "john@example.com" });

    leadId = res.body._id;

    expect(res.statusCode).toBe(200);
    expect(res.body.name).toBe("John Doe");
  });

  it("should send a mock email", async () => {
    const res = await request(app)
      .post("/send")
      .send({ leadId });

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("queued");
  });

  it("should receive a prospect reply", async () => {
    const res = await request(app)
      .post("/reply")
      .send({ leadId, content: "Hello from prospect" });

    expect(res.statusCode).toBe(200);
    expect(res.body.content).toBe("Hello from prospect");
  });

  it("should generate AI reply", async () => {
    const res = await request(app)
      .post("/ai/reply")
      .send({ leadId });

    expect(res.statusCode).toBe(200);
    expect(res.body.content).toContain("Thanks");
  });

  it("should fetch lead with messages", async () => {
    const res = await request(app).get(`/lead/${leadId}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.lead._id).toBe(leadId);
    expect(res.body.messages.length).toBeGreaterThanOrEqual(2); // reply + AI reply
  });
});
