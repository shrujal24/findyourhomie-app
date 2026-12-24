/** Every language someone can say they speak. The first ones show straight away, the rest under "Add another". */
export const LANGUAGE_NAMES = {
  english: "English", hindi: "Hindi", punjabi: "Punjabi", gujarati: "Gujarati", tamil: "Tamil", telugu: "Telugu",
  urdu: "Urdu", bengali: "Bengali", marathi: "Marathi", malayalam: "Malayalam", french: "French",
  arabic: "Arabic", assamese: "Assamese", cantonese: "Cantonese", dari: "Dari", farsi: "Farsi", italian: "Italian",
  kannada: "Kannada", kashmiri: "Kashmiri", konkani: "Konkani", korean: "Korean", mandarin: "Mandarin", nepali: "Nepali",
  odia: "Odia", pashto: "Pashto", portuguese: "Portuguese", russian: "Russian", sindhi: "Sindhi", sinhala: "Sinhala",
  somali: "Somali", spanish: "Spanish", tagalog: "Tagalog", tibetan: "Tibetan", tulu: "Tulu", ukrainian: "Ukrainian",
  vietnamese: "Vietnamese",
} as const;
export type LanguageId = keyof typeof LANGUAGE_NAMES;

const ALL = Object.keys(LANGUAGE_NAMES) as LanguageId[];
export const COMMON_LANGUAGES = ALL.slice(0, 11);
export const MORE_LANGUAGES = ALL.slice(11);
export const LANGUAGE_MAX = 20;

const known = (id: unknown): id is LanguageId => ALL.includes(id as LanguageId);
/** What is known in a saved list. */
export const readLanguages = (value: unknown) => (Array.isArray(value) ? value.filter(known) : []);
export const isLanguages = (value: unknown): value is LanguageId[] =>
  Array.isArray(value) && value.length > 0 && value.length <= LANGUAGE_MAX && new Set(value).size === value.length && value.every(known);
