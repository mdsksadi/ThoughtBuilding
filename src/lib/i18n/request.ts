import { getRequestConfig } from "next-intl/server";
import { cookies, headers } from "next/headers";
import { defaultLocale, isLocale } from "./config";

export default getRequestConfig(async () => {
  // Locale resolution (simple, local-friendly):
  // 1) cookie NEXT_LOCALE
  // 2) Accept-Language first token
  // 3) default
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get("NEXT_LOCALE")?.value;
  const headerLocale = (await headers()).get("accept-language")?.split(",")[0]?.split("-")[0];

  let locale = defaultLocale;
  if (cookieLocale && isLocale(cookieLocale)) locale = cookieLocale;
  else if (headerLocale && isLocale(headerLocale)) locale = headerLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
