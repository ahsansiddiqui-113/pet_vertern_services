import "server-only";
import { cookies } from "next/headers";
import { DICTS, isLang, LANG_COOKIE, type Lang } from "./i18n";

export async function getLang(): Promise<Lang> {
  const v = (await cookies()).get(LANG_COOKIE)?.value;
  return isLang(v) ? v : "en";
}

export async function getDict() {
  const lang = await getLang();
  return { lang, t: DICTS[lang] };
}
