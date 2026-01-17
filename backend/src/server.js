const app = require("./app");
const connectDB = require("./config/db");

async function startServer() {
  await connectDB();
  app.listen(4000, () => console.log("Server running on port 4000"));
}

startServer().catch((err) => {
  console.error("Failed to start server", err);
});
