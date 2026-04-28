import crypto from "crypto";
import config from "../config.js";

function verifyGitHubSignature(req) {
  const signature = req.get("x-hub-signature-256");

  if (!config.github.webhookSecret) return true;
  if (!signature) return false;

  const expected =
    "sha256=" +
    crypto
      .createHmac("sha256", config.github.webhookSecret)
      .update(req.body)
      .digest("hex");

  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  if (signatureBuffer.length !== expectedBuffer.length) return false;

  return crypto.timingSafeEqual(signatureBuffer, expectedBuffer);
}

export async function handleGitHubWebhook(req, res) {
  const event = req.get("x-github-event");

  if (!verifyGitHubSignature(req)) {
    return res.status(401).json({
      status: false,
      message: "Invalid GitHub webhook signature",
    });
  }

  let payload = {};

  try {
    payload = JSON.parse(req.body.toString("utf8"));
  } catch (error) {
    return res.status(400).json({
      status: false,
      message: "Invalid webhook JSON payload",
    });
  }

  if (event === "pull_request") {
    const action = payload.action;
    const prNumber = payload.pull_request?.number;
    const repo = payload.repository?.full_name;

    console.log(`[webhook] pull_request:${action} ${repo}#${prNumber}`);

    // Next phase: enqueue AI review job here.
    return res.json({
      status: true,
      message: "Pull request webhook received",
      event,
      action,
      repo,
      prNumber,
    });
  }

  return res.json({
    status: true,
    message: "Webhook received but ignored for now",
    event,
  });
}
