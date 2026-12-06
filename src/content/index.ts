import { en } from "./en";
import { es } from "./es";
import type { Content, Lang } from "./types";

export { shared } from "./shared";
export type { Content, Lang, Project, Experience } from "./types";

const contents: Record<Lang, Content> = { en, es };

/** Site copy for one language. English is the default (`/`); Spanish lives at `/es`. */
export function getContent(lang: Lang): Content {
  return contents[lang];
}
