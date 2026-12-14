import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import authRoutes from "./routes/auth.routes.js";
import reportRoutes from "./routes/report.routes.js";

const clientBuildDirectory = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../../client/dist"
);

export function createApp() {
  const app = express();

  app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
  }));
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  app.get("/api/health", (_req, res) => res.json({
    status: "ok",
    message: "Astrology API is running"
  }));
  app.use("/api/auth", authRoutes);
  app.use("/api/reports", reportRoutes);
  app.use(express.static(clientBuildDirectory));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/")) return next();

    res.sendFile(resolve(clientBuildDirectory, "index.html"), err => {
      if (err) next(err);
    });
  });

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(err.status || 500).json({
      message: err.message || "Internal server error"
    });
  });

  return app;
}
