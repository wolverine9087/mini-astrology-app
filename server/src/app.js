
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes.js";
import reportRoutes from "./routes/report.routes.js";

export function createApp() {
  const app = express();

  app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
  }));

  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      message: "Astrology API is running"
    });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/reports", reportRoutes);

  // Frontend is deployed separately on Vercel.
  app.use((req, res) => {
    res.status(404).json({ message: "API route not found" });
  });

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(err.status || 500).json({
      message: err.message || "Internal server error"
    });
  });

  return app;
}
