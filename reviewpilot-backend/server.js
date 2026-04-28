import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import config from "./config.js";

import authRoutes from "./routes/auth.routes.js";
import prRoutes from "./routes/pr.routes.js";
import webhookRoutes from "./routes/webhook.routes.js";
import analysisRoutes from "./routes/analysis.routes.js";

import {
  notFoundHandler,
  errorHandler,
} from "./middleware/error.middleware.js";

const app = express();

app.use(
  cors({
    origin: config.FRONTEND_URL,
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.json({
    status: true,
    message: "ReviewPilot AI backend is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/pr", prRoutes);
app.use("/api/webhook", webhookRoutes);
app.use("/api/analyze", analysisRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(config.PORT, () => {
  console.log(`ReviewPilot backend running on http://localhost:${config.PORT}`);
});