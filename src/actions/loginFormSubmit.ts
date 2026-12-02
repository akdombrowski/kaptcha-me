"use server";

import "server-only";

import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";

import createChallenges, {
  type GenerateChallengesRequestParams,
} from "@/actions/customFunction";
import redis from "@/utils/db/upstash";
import { hashChallengeAnswer } from "@/utils/challengeSecurity";
import { challengeRateLimit } from "@/utils/challengeRateLimit";
import { isGameTheme } from "@/utils/gameThemes";

const CHALLENGE_TTL_SECONDS = 5 * 60;
const SESSION_COOKIE = "kaptcha_session";

function gameSetup(value: FormDataEntryValue | null) {
  const difficulty = typeof value === "string" ? Number(value) : Number.NaN;

  switch (difficulty) {
    case 0:
      return { difficulty: 0, numOptions: 3, imgSize: 35 };
    case 1:
      return { difficulty: 1, numOptions: 9, imgSize: 25 };
    case 2:
      return { difficulty: 2, numOptions: 20, imgSize: 20 };
    default:
      throw new Error("Invalid difficulty");
  }
}

export default async function loginFormSubmit(formData: FormData) {
  const theme = formData.get("theme") ?? "racing";
  if (!isGameTheme(theme)) {
    return { ok: false, error: "Choose a valid theme." } as const;
  }

  const error = await challengeRateLimit("create");
  if (error) return { ok: false, error } as const;

  const { difficulty, numOptions, imgSize } = gameSetup(
    formData.get("difficulty"),
  );
  const params: GenerateChallengesRequestParams = {
    numOptions,
    imgSize,
    imgSizeRacing: imgSize,
    theme,
  };
  const challenge = await createChallenges(params);
  const sessionID = randomUUID();
  const answerHash = hashChallengeAnswer(sessionID, challenge.code);

  await redis.set(`kaptcha:challenge:${sessionID}`, answerHash, {
    ex: CHALLENGE_TTL_SECONDS,
  });

  const cookieStore = await cookies();
  const commonCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    maxAge: CHALLENGE_TTL_SECONDS,
  };
  cookieStore.set(SESSION_COOKIE, sessionID, {
    ...commonCookieOptions,
    path: "/",
  });
  cookieStore.set("difficulty", String(difficulty), {
    ...commonCookieOptions,
    path: "/kaptchame",
  });
  cookieStore.set("imgSize", String(imgSize), {
    ...commonCookieOptions,
    path: "/kaptchame",
  });
  cookieStore.set("gameTheme", theme, {
    ...commonCookieOptions,
    path: "/kaptchame",
  });

  return { ok: true, renderings: challenge.renderings } as const;
}
