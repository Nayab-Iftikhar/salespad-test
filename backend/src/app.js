// src/app.js
const express = require("express");
const cors = require("cors");
const app = express();

app.use(express.json());

// Enable CORS
app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

// Routes
const leadRoutes = require("./routes/index");
app.use("/", leadRoutes);
// Start background queue processing (skip when running tests to avoid open handles)
if (process.env.NODE_ENV !== "test") {
  const { startQueue } = require("./services/queueService");
  startQueue();
}

// EXPORT the app (important!)
module.exports = app;
