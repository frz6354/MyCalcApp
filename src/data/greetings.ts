export interface GreetingLocale {
  code: string;
  language: string;
  salutation: string;
  defaultTarget: string;
  punctuation: string;
  pronunciation: string;
  script: string;
  direction: "ltr" | "rtl";
}

export const GREETINGS: GreetingLocale[] = [
  {
    code: "en",
    language: "English",
    salutation: "Hello",
    defaultTarget: "World",
    punctuation: ".",
    pronunciation: "heh-LOH, wurld",
    script: "Latin",
    direction: "ltr",
  },
  {
    code: "es",
    language: "Español",
    salutation: "Hola",
    defaultTarget: "Mundo",
    punctuation: ".",
    pronunciation: "OH-lah, MOON-doh",
    script: "Latin",
    direction: "ltr",
  },
  {
    code: "ja",
    language: "日本語",
    salutation: "こんにちは",
    defaultTarget: "世界",
    punctuation: "。",
    pronunciation: "kon-nee-chee-wah, seh-kai",
    script: "Kana / Kanji",
    direction: "ltr",
  },
  {
    code: "fr",
    language: "Français",
    salutation: "Bonjour",
    defaultTarget: "le Monde",
    punctuation: ".",
    pronunciation: "bohn-ZHOOR, luh mohnd",
    script: "Latin",
    direction: "ltr",
  },
  {
    code: "de",
    language: "Deutsch",
    salutation: "Hallo",
    defaultTarget: "Welt",
    punctuation: ".",
    pronunciation: "HAH-loh, velt",
    script: "Latin",
    direction: "ltr",
  },
  {
    code: "ar",
    language: "العربية",
    salutation: "مرحباً",
    defaultTarget: "بالعالم",
    punctuation: ".",
    pronunciation: "mar-ha-ban bil-aa-lam",
    script: "Arabic",
    direction: "rtl",
  },
  {
    code: "hi",
    language: "हिंदी",
    salutation: "नमस्ते",
    defaultTarget: "दुनिया",
    punctuation: "।",
    pronunciation: "na-mas-te, doo-nee-yah",
    script: "Devanagari",
    direction: "ltr",
  },
  {
    code: "zh",
    language: "中文",
    salutation: "你好",
    defaultTarget: "世界",
    punctuation: "。",
    pronunciation: "nee-how, shih-jyeh",
    script: "Han",
    direction: "ltr",
  },
];

export function formatGreeting(locale: GreetingLocale, customName: string): string {
  const trimmed = customName.trim();
  const target = trimmed.length > 0 ? trimmed : locale.defaultTarget;

  if (locale.code === "ja" || locale.code === "zh") {
    return `${locale.salutation}、${target}${locale.punctuation}`;
  }

  if (locale.code === "ar" && trimmed.length === 0) {
    return `${locale.salutation} ${target}${locale.punctuation}`;
  }

  return `${locale.salutation}, ${target}${locale.punctuation}`;
}
