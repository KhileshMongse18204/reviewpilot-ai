import axios from "axios";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import config from "../config.js";

const {
  GITHUB_CLIENT_ID,
  GITHUB_CLIENT_SECRET,
  GITHUB_CALLBACK_URL,
  FRONTEND_URL,
  JWT_SECRET,
  NODE_ENV,
} = config;

const isProduction = NODE_ENV === "production";

function createToken(user, githubAccessToken) {
  return jwt.sign(
    {
      id: user.id,
      username: user.login,
      avatarUrl: user.avatar_url,
      profileUrl: user.html_url,
      githubAccessToken,
    },
    JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );
}

function cookieOptions(httpOnly = true) {
  return {
    httpOnly,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

function clearAuthCookies(res) {
  res.clearCookie("reviewpilot_token", {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
  });

  res.clearCookie("reviewpilot_user", {
    httpOnly: false,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
  });
}

export function githubLogin(req, res) {
  // Validate GitHub OAuth credentials
  if (
    !GITHUB_CLIENT_ID ||
    !GITHUB_CLIENT_SECRET ||
    GITHUB_CLIENT_ID.includes("PASTE_YOUR") ||
    GITHUB_CLIENT_SECRET.includes("PASTE_YOUR")
  ) {
    return res.status(500).json({
      status: false,
      message:
        "GitHub OAuth credentials are missing or still set to placeholder values. Please update reviewpilot-backend/.env with real GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET.",
    });
  }

  clearAuthCookies(res);

  const state = crypto.randomBytes(24).toString("hex");

  res.cookie("reviewpilot_oauth_state", state, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge: 10 * 60 * 1000,
  });

  const githubAuthUrl = new URL("https://github.com/login/oauth/authorize");

  githubAuthUrl.searchParams.set("client_id", GITHUB_CLIENT_ID);
  githubAuthUrl.searchParams.set("redirect_uri", GITHUB_CALLBACK_URL);
  githubAuthUrl.searchParams.set("scope", "read:user user:email repo");
  githubAuthUrl.searchParams.set("state", state);

  /*
    This asks GitHub to show account selection where supported.
    Note: GitHub may still auto-login if the browser already has an active GitHub session.
  */
  githubAuthUrl.searchParams.set("prompt", "select_account");

  return res.redirect(githubAuthUrl.toString());
}

export async function githubCallback(req, res) {
  try {
    const { code, state } = req.query;
    const savedState = req.cookies.reviewpilot_oauth_state;

    if (!code) {
      return res.redirect(`${FRONTEND_URL}/home?error=missing_github_code`);
    }

    if (!state || !savedState || state !== savedState) {
      return res.redirect(`${FRONTEND_URL}/home?error=invalid_oauth_state`);
    }

    res.clearCookie("reviewpilot_oauth_state");

    const tokenResponse = await axios.post(
      "https://github.com/login/oauth/access_token",
      {
        client_id: GITHUB_CLIENT_ID,
        client_secret: GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: GITHUB_CALLBACK_URL,
      },
      {
        headers: {
          Accept: "application/json",
        },
      }
    );

    const accessToken = tokenResponse.data?.access_token;

    if (!accessToken) {
      return res.redirect(`${FRONTEND_URL}/home?error=github_token_failed`);
    }

    const userResponse = await axios.get("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.github+json",
      },
    });

    const githubUser = userResponse.data;

    const appToken = createToken(githubUser, accessToken);

    clearAuthCookies(res);

    res.cookie("reviewpilot_token", appToken, cookieOptions(true));

    res.cookie(
      "reviewpilot_user",
      JSON.stringify({
        id: githubUser.id,
        username: githubUser.login,
        avatarUrl: githubUser.avatar_url,
        profileUrl: githubUser.html_url,
      }),
      cookieOptions(false)
    );

    return res.redirect(`${FRONTEND_URL}/home?login=success`);
  } catch (error) {
    console.error(
      "GitHub OAuth callback error:",
      error.response?.data || error.message
    );

    return res.redirect(`${FRONTEND_URL}/home?error=github_auth_failed`);
  }
}

export function getMe(req, res) {
  try {
    const token = req.cookies.reviewpilot_token;

    if (!token) {
      return res.status(401).json({
        status: false,
        message: "Not authenticated",
        user: null,
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    return res.json({
      status: true,
      message: "Authenticated user",
      user: {
        id: decoded.id,
        username: decoded.username,
        avatarUrl: decoded.avatarUrl,
        profileUrl: decoded.profileUrl,
      },
    });
  } catch (error) {
    return res.status(401).json({
      status: false,
      message: "Invalid or expired token",
      user: null,
    });
  }
}

export function logout(req, res) {
  clearAuthCookies(res);

  return res.json({
    status: true,
    message: "Logged out successfully",
  });
}