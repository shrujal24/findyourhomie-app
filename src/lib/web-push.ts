import { createCipheriv, createECDH, createPrivateKey, hkdfSync, randomBytes, sign, type ECDH } from "node:crypto";

/**
 * Web push, as every phone browser expects it: RFC 8291 locks the message so only that phone can open it, and RFC 8292
 * (VAPID) proves it came from us. About fifty lines, so it isn't worth a package. tests/web-push.mjs checks it against
 * the example in the standard.
 */
export type Device = { endpoint: string; p256dh: string; auth: string };

const CURVE = "prime256v1";
const b64 = (bytes: Buffer) => bytes.toString("base64url"), raw = (text: string) => Buffer.from(text, "base64url");
const hkdf = (salt: Buffer, key: Buffer, info: Buffer, size: number) => Buffer.from(hkdfSync("sha256", key, salt, info, size));

function pairOf(privateKey: string) {
  const pair = createECDH(CURVE);
  pair.setPrivateKey(raw(privateKey));
  return pair;
}
/** What browsers need to recognise us. Safe to share. */
export const publicKeyOf = (privateKey: string) => b64(pairOf(privateKey).getPublicKey());
export function newPrivateKey() {
  // Leading zeros are dropped now and then, and the key must always be 32 bytes.
  return b64(Buffer.concat([Buffer.alloc(32), freshPair().getPrivateKey()]).subarray(-32));
}

function freshPair() { const pair = createECDH(CURVE); pair.generateKeys(); return pair; }
/** `once` and `salt` are fresh for every message. Only the test passes its own. */
export function lock(text: string, to: Pick<Device, "p256dh" | "auth">, once: ECDH = freshPair(), salt = randomBytes(16)) {
  const theirs = raw(to.p256dh), ours = once.getPublicKey();
  const shared = hkdf(raw(to.auth), once.computeSecret(theirs), Buffer.concat([Buffer.from("WebPush: info\0"), theirs, ours]), 32);
  const key = hkdf(salt, shared, Buffer.from("Content-Encoding: aes128gcm\0"), 16), nonce = hkdf(salt, shared, Buffer.from("Content-Encoding: nonce\0"), 12);
  const cipher = createCipheriv("aes-128-gcm", key, nonce);
  const size = Buffer.alloc(4);
  size.writeUInt32BE(4096);
  // The 2 marks the end of the text.
  return Buffer.concat([salt, size, Buffer.from([ours.length]), ours, cipher.update(Buffer.concat([Buffer.from(text), Buffer.from([2])])), cipher.final(), cipher.getAuthTag()]);
}

/** A short signed note that says who is sending, good for this phone maker's server only. */
export function signature(endpoint: string, privateKey: string, contact: string, now = Date.now()) {
  const pub = pairOf(privateKey).getPublicKey(), part = (value: object) => b64(Buffer.from(JSON.stringify(value)));
  const head = `${part({ typ: "JWT", alg: "ES256" })}.${part({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: contact })}`;
  const key = createPrivateKey({ format: "jwk", key: { kty: "EC", crv: "P-256", d: privateKey, x: b64(pub.subarray(1, 33)), y: b64(pub.subarray(33)) } });
  return `vapid t=${head}.${b64(sign("sha256", Buffer.from(head), { key, dsaEncoding: "ieee-p1363" }))}, k=${b64(pub)}`;
}

/** Only the phone makers' own servers. Without this, a made-up address could point our server at anything. */
export function isPushAddress(endpoint: string, local = false) {
  try {
    const { protocol, hostname, port, username } = new URL(endpoint);
    if (local && hostname === "localhost") return true;
    return protocol === "https:" && !port && !username && /^(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/.test(hostname);
  } catch { return false; }
}
