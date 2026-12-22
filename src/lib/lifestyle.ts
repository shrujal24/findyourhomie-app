/** Every lifestyle chip in the app. `both` is the label used when two people share it. */
export const LIFESTYLE = {
  veg: { emoji: "🥗", label: "Vegetarian", both: "Both veg" },
  eggetarian: { emoji: "🍳", label: "Eggetarian", both: "Both eggetarian" },
  jain: { emoji: "🌱", label: "Jain food", both: "Both eat Jain food" },
  halal: { emoji: "🍽️", label: "Halal", both: "Both eat halal" },
  nonveg: { emoji: "🍗", label: "Non-veg", both: "Both non-veg" },
  english: { emoji: "💬", label: "English", both: "Both speak English" },
  hindi: { emoji: "💬", label: "Hindi", both: "Both speak Hindi" },
  gujarati: { emoji: "💬", label: "Gujarati", both: "Both speak Gujarati" },
  punjabi: { emoji: "💬", label: "Punjabi", both: "Both speak Punjabi" },
  tamil: { emoji: "💬", label: "Tamil", both: "Both speak Tamil" },
  telugu: { emoji: "💬", label: "Telugu", both: "Both speak Telugu" },
  urdu: { emoji: "💬", label: "Urdu", both: "Both speak Urdu" },
  bengali: { emoji: "💬", label: "Bengali", both: "Both speak Bengali" },
  early: { emoji: "🌅", label: "Early bird", both: "Both early birds" },
  night: { emoji: "🌙", label: "Night owl", both: "Both night owls" },
  tidy: { emoji: "🧼", label: "Super tidy", both: "Both super tidy" },
  relaxed: { emoji: "🧺", label: "Easygoing tidy", both: "Both easygoing" },
  quiet: { emoji: "🎧", label: "Quiet", both: "Both like quiet" },
  social: { emoji: "🎉", label: "Loves guests", both: "Both love guests" },
  wfh: { emoji: "💻", label: "WFH", both: "Both WFH" },
  smokefree: { emoji: "🚭", label: "Smoke-free", both: "Both smoke-free" },
  pets: { emoji: "🐶", label: "Pet friendly", both: "Both pet friendly" },
  chai: { emoji: "☕", label: "Chai lover", both: "Both chai lovers" },
  cooks: { emoji: "🍛", label: "Loves cooking", both: "Both love cooking" },
  gym: { emoji: "🏋️", label: "Gym regular", both: "Both hit the gym" },
} as const satisfies Record<string, { emoji: string; label: string; both: string }>;

export type LifestyleId = keyof typeof LIFESTYLE;

export const FOOD: LifestyleId[] = ["veg", "eggetarian", "jain", "halal", "nonveg"];
export const LANGUAGES: LifestyleId[] = ["english", "hindi", "gujarati", "punjabi", "tamil", "telugu", "urdu", "bengali"];
