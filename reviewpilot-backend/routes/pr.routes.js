import express from "express";
import { getRepositories } from "../controllers/pr.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/repositories", requireAuth, getRepositories);

export default router;