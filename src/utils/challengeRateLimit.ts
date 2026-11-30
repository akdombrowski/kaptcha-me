import "server-only";

import { createHash } from "node:crypto";
import { isIP } from "node:net";
import { headers } from "next/headers";
import redis from "@/utils/db/upstash";

const WINDOW_SECONDS = 60;
const limits = { create: 10, verify: 20 };

// Increment and set expiry atomically so simultaneous requests share a limit.
const increment = `
local count = tonumber(redis.call("GET", KEYS[1]) or "0")
if count >= tonumber(ARGV[1]) then return 0 end
count = redis.call("INCR", KEYS[1])
if count == 1 then redis.call("EXPIRE", KEYS[1], ARGV[2]) end
return 1
`;

export async function challengeRateLimit(operation: keyof typeof limits) {
  const requestHeaders = await headers();
  const forwarded =
    process.env.VERCEL === "1"
      ? requestHeaders.get("x-forwarded-for")?.trim()
      : undefined;
  const client = forwarded && isIP(forwarded) ? forwarded : "shared";
  const digest = createHash("sha256").update(client).digest("hex");

  try {
    const allowed = await redis.eval<[number, number], number>(
      increment,
      [`kaptcha:ratelimit:${operation}:${digest}`],
      [limits[operation], WINDOW_SECONDS],
    );
    return allowed === 1 ? null : "Too many requests. Try again in a minute.";
  } catch {
    return "Challenges are temporarily unavailable. Try again shortly.";
  }
}
