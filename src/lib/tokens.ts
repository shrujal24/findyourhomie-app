// Generated from design-system/design-tokens.json. Do not edit. Run: npm run tokens

/** For animations started from JavaScript, where CSS variables can't be used. */
export const DURATION = {
  "instant": 100,
  "fast": 200,
  "base": 300,
  "slow": 400
} as const;

/** Homie Pulse, the launch animation, in milliseconds. */
export const LAUNCH = {
  "awaken": 430,
  "beat": 1150,
  "heart": 790,
  "gap": 230,
  "ripple": 1300,
  "word": 1500,
  "reveal": 900,
  "stay": 4700,
  "leave": 500,
  "logo": 600,
  "max": 7000
} as const;

export const EASE = {
  "out": "cubic-bezier(0.22, 1, 0.36, 1)",
  "exit": "cubic-bezier(0.5, 0, 0.9, 0.4)",
  "spring": "cubic-bezier(0.34, 1.5, 0.64, 1)",
  "glide": "cubic-bezier(0.3, 1.2, 0.4, 1)"
} as const;

/** For places that need a raw colour, such as the manifest and the browser theme colour. */
export const COLOR = {
  "canvas": "#FFF8EE",
  "primary": "#007C7C",
  "ink": "#064B4D"
} as const;
