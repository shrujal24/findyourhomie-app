import type { HabitFilter, Habits } from "./habits";
import type { LifestyleId } from "./lifestyle";
import type { SaidGender } from "./onboarding/questions";
import type { Distance, PlaceId, Spot } from "./places";

/** Any size or shape works. `focus` is the CSS position to keep in view, e.g. "50% 20%". */
export type PhotoSource = { src: string; /** Loads it as it is. For private photos, which Next can't fetch to resize. */ direct?: boolean; focus?: string; /** Its main colour, 0 to 359, worked out once at upload by `photoHue`. Missing for black and white photos. */ hue?: number };

/** Describes an illustrated homie, used when someone has no photo. */
export type HomieLook = {
  face: "oval" | "round" | "square" | "long" | "heart";
  expression: "smile" | "grin" | "laugh" | "calm" | "smirk";
  skin: string;
  hair: "short" | "fade" | "curly" | "long" | "wavy" | "bun" | "bob" | "braid" | "turban" | "hijab";
  hairColor: string;
  outfit: "crew" | "hoodie" | "collar" | "kurta";
  top: string;
  backdrop: string;
  /** Shifts the features sideways so the head looks turned. About -8 to 8. */
  turn?: number;
  beard?: "full" | "stubble";
  /** Frame colour. */
  glasses?: string;
  earrings?: boolean;
  softBrows?: boolean;
};

export type Homie = {
  id: string;
  name: string;
  age: number;
  role?: string;
  area: string;
  /** Everywhere they want to live. */
  spots: Spot[];
  budget: [number, number] | null;
  moveIn?: string;
  /** null when there isn't enough to compare yet. */
  match: number | null;
  verified: boolean;
  /** One short line for the swipe card. */
  headline?: string;
  bio?: string;
  lifestyle: LifestyleId[];
  /** Quiz answers. A missing one means they haven't answered. */
  habits: Habits;
  photo?: PhotoSource;
  /** Only for the filter, never shown on a card. Missing when they haven't said, or would rather not. */
  gender?: SaidGender;
  /** Sample people are drawn. A real person without a photo gets a plain outline. */
  look?: HomieLook;
  /** Made up, and labelled as such. Shown to visitors without an account. */
  sample?: boolean;
};

/** A made-up person, who has everything filled in. */
export type SampleHomie = Homie & Required<Pick<Homie, "role" | "moveIn" | "headline" | "bio" | "look">> & { match: number; budget: [number, number] };

export type RoomLook = {
  wall: string;
  floor: string;
  blanket: string;
  accent: string;
  extra: "desk" | "plant" | "lights" | "sofa";
};

export type Room = {
  id: string;
  title: string;
  type: "Private room" | "Shared room" | "Basement unit" | "Sublet" | "Whole apartment";
  area: string;
  spot: Spot;
  price: number;
  utilities: boolean;
  moveIn: string;
  lease: string;
  transit: string;
  features: string[];
  /** Homie ids of people already living there. Empty for whole-unit listings. */
  household: string[];
  lifestyle: LifestyleId[];
  /** Whole units have no housemates to match with, so there is no score. */
  match: number | null;
  photo?: PhotoSource;
  look: RoomLook;
};

export type Chat = {
  id: string;
  homieId: string;
  kind: "homie" | "room";
  last: string;
  time: string;
  unread: number;
};

/** A request someone sent to join my place. */
export type IncomingRequest = { id: string; homieId: string; listing: string; note?: string; minutesLeft: number };

/** A request I sent to a room owner. */
export type SentRequest = { id: string; roomId: string; status: "pending" | "accepted" | "closed"; minutesLeft: number };

export type Story = {
  id: string;
  homieIds: [string, string];
  title: string;
  body: string;
  city: string;
  tags: string[];
  likes: number;
  photo: PhotoSource & { alt: string };
};

export type Filters = {
  /** Who to live with. None picked means anyone. */
  genders: SaidGender[];
  habits: HabitFilter;
  place: PlaceId;
  /** Only used when `place` is a city. */
  within: Distance;
  budget: [number, number];
  food: LifestyleId[];
  languages: LifestyleId[];
};
