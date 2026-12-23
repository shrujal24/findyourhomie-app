// Loaded into the app under test. Sends its calls to Google's token address to the stand-in server instead, so
// the app itself needs no test-only setting.
const real = globalThis.fetch;
globalThis.fetch = (input, init) => (String(input?.url ?? input) === "https://oauth2.googleapis.com/token" ? real(`${process.env.SUPABASE_URL}/google/token`, init) : real(input, init));
