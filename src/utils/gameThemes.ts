import racing from "../../public/kaptchame-links/racing.json";
import seeingDouble from "../../public/kaptchame-links/seeingDouble.json";
import ahhhhhh from "../../public/kaptchame-links/ahhhhhh.json";
import bitwarden from "../../public/kaptchame-links/bitwarden.json";
import anthroid from "../../public/kaptchame-links/anthroid.json";

export const gameThemes = {
  racing: { label: "Racing", bg: racing.bg },
  seeingDouble: { label: "Seeing Double", bg: seeingDouble.bg },
  ahhhhhh: { label: "Ahhhhhh", bg: ahhhhhh.bg },
  bitwarden: { label: "Bitwarden", bg: bitwarden.bg },
  anthroid: { label: "Anthroid", bg: anthroid.bg },
};

export type GameTheme = keyof typeof gameThemes;

export function isGameTheme(value: unknown): value is GameTheme {
  return typeof value === "string" && Object.hasOwn(gameThemes, value);
}
