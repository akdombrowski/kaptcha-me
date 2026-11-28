"use server";

import "server-only";

import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

import redis from "@/utils/db/upstash";
import { hashChallengeAnswer } from "@/utils/challengeSecurity";
import { challengeRateLimit } from "@/utils/challengeRateLimit";

const SESSION_COOKIE = "kaptcha_session";
const MAX_CHOICE_LENGTH = 128;

export type ChallengeResult = { ok: boolean; message: string };

export default async function submitChoice(
  formData: FormData,
): Promise<ChallengeResult> {
  const choice = formData.get("challenge");
  if (typeof choice !== "string" || choice.length > MAX_CHOICE_LENGTH) {
    return { ok: false, message: "Invalid challenge response." };
  }

  const cookieStore = await cookies();
  const sessionID = cookieStore.get(SESSION_COOKIE)?.value;
  if (!sessionID) {
    return { ok: false, message: "This challenge has expired." };
  }

  const error = await challengeRateLimit("verify");
  if (error) return { ok: false, message: error };

  cookieStore.delete(SESSION_COOKIE);
  const expected = await redis.getdel<string>(`kaptcha:challenge:${sessionID}`);
  if (!expected) {
    return { ok: false, message: "This challenge has expired." };
  }

  const actual = hashChallengeAnswer(sessionID, choice);
  const expectedBuffer = Buffer.from(expected);
  const actualBuffer = Buffer.from(actual);
  const ok =
    expectedBuffer.length === actualBuffer.length &&
    timingSafeEqual(expectedBuffer, actualBuffer);

  return ok
    ? { ok: true, message: "Challenge passed." }
    : { ok: false, message: "Incorrect choice. Start a new challenge." };
}
