// Checks how we lock and sign phone notifications, against the example in RFC 8291 (appendix A). No browser or build needed.
import { createECDH, createPublicKey, verify } from "node:crypto";
import { isPushAddress, lock, newPrivateKey, publicKeyOf, signature } from "../src/lib/web-push.ts";

let failed = 0;
const check = (name, ok) => { if (!ok) failed++; console.log(`${ok ? "pass" : "FAIL"}  ${name}`); };
const once = createECDH("prime256v1");
once.setPrivateKey(Buffer.from("yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw", "base64url"));
const locked = lock("When I grow up, I want to be a watermelon", { p256dh: "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4", auth: "BTBZMqHH6r4Tts7J_aSIgg" }, once, Buffer.from("DGv6ra1nlYgDCS1FRnbzlw", "base64url"));
check("locks exactly as the standard's example", locked.toString("base64url") === "DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN");

const key = newPrivateKey(), pub = Buffer.from(publicKeyOf(key), "base64url");
const [, token, shown] = signature("https://fcm.googleapis.com/fcm/send/abc", key, "https://example.com").match(/^vapid t=(.+), k=(.+)$/);
const [head, claims, mark] = token.split("."), said = JSON.parse(Buffer.from(claims, "base64url"));
const checker = createPublicKey({ format: "jwk", key: { kty: "EC", crv: "P-256", x: pub.subarray(1, 33).toString("base64url"), y: pub.subarray(33).toString("base64url") } });
check("signature opens with the key we show", shown === pub.toString("base64url") && verify("sha256", Buffer.from(`${head}.${claims}`), { key: checker, dsaEncoding: "ieee-p1363" }, Buffer.from(mark, "base64url")));
check("signature is for that server only, and runs out within a day", said.aud === "https://fcm.googleapis.com" && said.exp - Date.now() / 1000 < 86_400);
check("a private key is always 32 bytes", Array.from({ length: 600 }, newPrivateKey).every((k) => Buffer.from(k, "base64url").length === 32));
check("only phone makers' servers", ["https://fcm.googleapis.com/fcm/send/a", "https://web.push.apple.com/a", "https://updates.push.services.mozilla.com/wpush/v2/a", "https://wns2-par02p.notify.windows.com/w/?token=a"].every((a) => isPushAddress(a))
  && ["http://fcm.googleapis.com/a", "https://fcm.googleapis.com.evil.com/a", "https://evilpush.apple.com/a", "https://localhost/a", "https://169.254.169.254/a", "https://fcm.googleapis.com:8443/a", "https://a@fcm.googleapis.com/", "nonsense"].every((a) => !isPushAddress(a)));
console.log(failed ? `\n${failed} failed` : "\nAll web push checks pass");
process.exit(failed ? 1 : 0);
