import dotenv from "dotenv";

dotenv.config();

const config = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: process.env.PORT || 5000,

  GITHUB_CLIENT_ID: process.env.GITHUB_CLIENT_ID,
  GITHUB_CLIENT_SECRET: process.env.GITHUB_CLIENT_SECRET,
  GITHUB_CALLBACK_URL:
    process.env.GITHUB_CALLBACK_URL ||
    "http://localhost:5000/api/auth/github/callback",

  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:5173",

  JWT_SECRET:
    process.env.JWT_SECRET || "reviewpilot_super_secret_key_change_later",

  GEMINI_API_KEY: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY,
  GEMINI_MODEL: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  GEMINI_FALLBACK_MODELS:
    process.env.GEMINI_FALLBACK_MODELS ||
    "gemini-2.5-flash-lite,gemini-2.5-flash",
};

export default config;