import type { Match } from "./chat";
import { CHATS, HOMIES, homieById, NEW_MATCHES } from "./mock-data";

/** Made-up chats, always tagged "Sample". For visitors, and until someone has a match of their own. They live in the code only. */
export type SampleChat = Match & { kind: "homie" | "room"; when: string; lines: [mine: boolean, text: string][] };

const LINES: Record<string, [boolean, string][]> = {
  diya: [[true, "Hi Diya! Your dal dhokli Sundays sound like home."], [false, "Hi! You're invited, but you're on chai duty."], [true, "Deal. Adrak or elaichi?"], [false, "Both. Do you usually eat before or after the gym?"], [false, "Haha yes, chai before anything else"]],
  harman: [[false, "Hey! You're in Brampton too?"], [true, "Yes, near Bramalea. Free to meet this weekend?"], [false, "Saturday works! Want to meet at the library?"]],
  meera: [[true, "Hi Meera, does the room get much light?"], [false, "The room gets sun until about four"]],
  zain: [[true, "Is Wi-Fi part of the rent?"], [false, "Yep, Wi-Fi is included"]],
};

export const SAMPLE_CHATS: SampleChat[] = [
  ...CHATS.map((c): SampleChat => ({ id: `sample-${c.homieId}`, kind: c.kind, when: c.time, at: "", seen: true, homie: { ...homieById(c.homieId), sample: true }, unread: c.unread, last: { text: c.last, photo: false, mine: false, at: "" }, lines: LINES[c.homieId] })),
  ...NEW_MATCHES.map((id): SampleChat => ({ id: `sample-${id}`, kind: "homie", when: "", at: "", seen: false, homie: { ...HOMIES.find((h) => h.id === id)!, sample: true }, unread: 0, last: null, lines: [] })),
];
export const sampleChat = (id: string) => SAMPLE_CHATS.find((c) => c.id === id);
