import "server-only";

import { createHmac } from "node:crypto";

function challengeSecret(): string {
  const secret = process.env.CHALLENGE_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("CHALLENGE_SECRET must be at least 32 characters");
  }
  return secret;
}

export function hashChallengeAnswer(sessionID: string, answer: string): string {
  return createHmac("sha256", challengeSecret())
    .update(`kaptcha-v1\0${sessionID}\0${answer}`, "utf8")
    .digest("base64url");
}
