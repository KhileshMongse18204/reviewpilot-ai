import jwt from "jsonwebtoken";
import config from "../config.js";

export function requireAuth(req, res, next) {
  try {
    const token = req.cookies.reviewpilot_token;

    if (!token) {
      return res.status(401).json({
        status: false,
        message: "Not authenticated",
      });
    }

    const decoded = jwt.verify(token, config.JWT_SECRET);

    req.user = {
      id: decoded.id,
      username: decoded.username,
      avatarUrl: decoded.avatarUrl,
      profileUrl: decoded.profileUrl,
      githubAccessToken: decoded.githubAccessToken,
    };

    if (!req.user.githubAccessToken) {
      return res.status(401).json({
        status: false,
        message: "GitHub access token missing. Please sign in again.",
      });
    }

    next();
  } catch (error) {
    return res.status(401).json({
      status: false,
      message: "Invalid or expired session",
    });
  }
}