import { cookies } from "next/headers";

import dynamic from "next/dynamic";
import { gameThemes, isGameTheme } from "@/utils/gameThemes";

const DynamicBD = dynamic(() => import("@/kaptchame/bd/BotDetection"));

export default async function KaptchaMePage() {
  const kookies = await cookies();
  const imgSize = kookies.get("imgSize");
  const size = imgSize ? Number.parseInt(imgSize.value) : 21;
  const savedTheme = kookies.get("gameTheme")?.value;
  const theme = isGameTheme(savedTheme) ? savedTheme : "racing";
  const { bg } = gameThemes[theme];

  return <DynamicBD imgSize={size} themeSrc={bg} vertical={theme !== "racing"} />;
}
