// What people nearby have been up to. Made-up until there is a backend, and marked "Sample" on screen.
import { ROOMS } from "./mock-data";

export type HappeningKind = "team" | "room" | "win" | "joined";

export type Team = { names: string; about: string; area: string; budget: [number, number]; moveIn: string };

export type Happening = {
  id: string;
  kind: HappeningKind;
  who: string;
  what: string;
  /** Fits on one line of a phone. */
  short: string;
  city: string;
  minutesAgo: number;
  /** Initials or a count. Rooms show a house instead. */
  badge?: string;
  team?: Team;
  roomId?: string;
};

/** Rooms come from the real list, so opening one always shows the same place. */
const room = ROOMS[0];

export const HAPPENINGS: Happening[] = [
  { id: "h1", kind: "win", who: "Jay", what: "found a room in Bramalea with 2 homies", short: "found a room with 2 homies", city: "Brampton", minutesAgo: 12, badge: "J" },
  {
    id: "h2", kind: "team", who: "Harman & Sagar", what: "teamed up and need a third homie", short: "need a third homie", city: "Brampton", minutesAgo: 38, badge: "H+S",
    team: { names: "Harman & Sagar", about: "Two early risers looking for a three-bedroom to share, and one more homie to fill it.", area: "Brampton", budget: [800, 1000], moveIn: "Feb 1" },
  },
  { id: "h3", kind: "room", who: "New room", what: `in Bramalea, $${room.price}, veg kitchen`, short: `Bramalea, $${room.price}, veg kitchen`, city: "Brampton", minutesAgo: 60, roomId: room.id },
  { id: "h4", kind: "win", who: "Sam", what: "found a room and roommates", short: "found a room and roommates", city: "Mississauga", minutesAgo: 120, badge: "S" },
  { id: "h5", kind: "joined", who: "3 new homies", what: "who speak Gujarati joined", short: "who speak Gujarati joined", city: "Mississauga", minutesAgo: 180, badge: "+3" },
  { id: "h6", kind: "win", who: "Priya", what: "got a room request accepted", short: "got a room request accepted", city: "Etobicoke", minutesAgo: 240, badge: "P" },
];

export const ago = (minutes: number) => (minutes < 60 ? `${minutes} min ago` : `${Math.round(minutes / 60)} h ago`);
export const agoShort = (minutes: number) => (minutes < 60 ? `${minutes}m` : `${Math.round(minutes / 60)}h`);

/** What tapping an item opens, if anything. */
export const actionOf = (h: Happening) => (h.team ? "See team" : h.roomId ? "See room" : null);
