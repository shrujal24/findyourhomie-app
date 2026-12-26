/** Remembers whose code we're waiting for, so the email never appears in a web address. */
export const EMAIL_COOKIE = "fyh-auth-email";
/** The screen someone was on when they tapped Google. */
export const FROM_COOKIE = "fyh-auth-from";
/** The shared room or story someone opened before they had signed in, so they still get there. */
export const LINK_COOKIE = "fyh-link";
const SHARED = /^\/[rs]\/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
/** Only ever one of our own shared pages. Anyone can write a cookie, so it is checked again when read. */
export const sharedLink = (path?: string) => (path && SHARED.test(path) ? path : null);
/** One Google sign-in in progress. */
export const GOOGLE_COOKIE = "fyh-google";
