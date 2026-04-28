import express from "express";
import { analyzeRepositoryController } from "../controllers/analysis.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/repository", requireAuth, analyzeRepositoryController);

export default router;