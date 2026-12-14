
import dotenv from "dotenv";

dotenv.config();

import { initializeDatabase } from "./config/database.js";
import { createApp } from "./app.js";

if (!process.env.JWT_SECRET) {
  console.error("Missing required environment variable: JWT_SECRET");
  process.exit(1);
}

const port = process.env.PORT || 5000;

async function startServer() {
  try {
    await initializeDatabase();

    const app = createApp();

    app.listen(port, () => {
      console.log(`Server running on ${port}`);
    });
  } catch (err) {
    console.error("PostgreSQL initialization failed:", err.message);
    process.exit(1);
  }
}

startServer();
