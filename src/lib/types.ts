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
  /** null only for someone asking about a whole place: their age isn't the landlord's to choose by. */
  age: number | null;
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
export type SampleHomie = Homie & Required<Pick<Homie, "role" | "moveIn" | "headline" | "bio" | "look">> & { match: number; age: number; budget: [number, number] };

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
  type: "Private room" | "Shared room" | "Basement unit" | "Sublet" | "Whole apartment" | "Whole house";
  area: string;
  spot: Spot;
  price: number;
  utilities: boolean;
  moveIn: string;
  lease: string;
  transit?: string;
  features: string[];
  /** Sample homes only: ids of the sample people living there. */
  household: string[];
  /** Real shared homes: what the owner said about the people living there. */
  home?: { people: number | null; genders: SaidGender[]; habits: Habits };
  lifestyle: LifestyleId[];
  /** Whole units have no housemates to match with, so there is no score. */
  match: number | null;
  photo?: PhotoSource;
  /** Every photo, the cover first. */
  photos?: PhotoSource[];
  /** Only sample rooms are drawn. */
  look?: RoomLook;
  deposit?: number;
  rules?: string[];
  about?: string;
  /** Who posted it. Missing for visitors without an account. */
  owner?: { id: string; name: string; age: number | null; photo?: PhotoSource };
  postedAt?: string;
  /** For sorting only: the day it's free, "0" for now and "9" for flexible. */
  freeFrom?: string;
  /** Kept by me on the server. */
  saved?: boolean;
  /** Made up, and labelled as such. */
  sample?: boolean;
};

export type Chat = {
  id: string;
  homieId: string;
  kind: "homie" | "room";
  last: string;
  time: string;
  unread: number;
};

/** Time to answer a request: when it runs out, or minutes left for a sample. */
export type TimeLeft = { until: string } | { minutesLeft: number };
/** A request someone sent to join my place. */
export type IncomingRequest = { id: string; homie: Homie; roomId?: string; listing: string; note?: string | null; time: TimeLeft };

/** A request I sent to a room owner. `chat` is there once they said yes. */
export type SentRequest = { id: string; room: Room; status: "pending" | "accepted" | "closed"; time: TimeLeft; chat?: string | null };

export type Story = {
  id: string;
  /** "Diya and Ananya" */
  names: string;
  /** The two sample people, to draw them. */
  people?: Homie[];
  title: string;
  body: string;
  city: string;
  tags: string[];
  likes: number;
  liked?: boolean;
  photo?: PhotoSource & { alt: string };
  mine?: boolean;
  sample?: boolean;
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
  /** Rooms only: the kinds, the features by name, and whether it must be close to transit or include utilities. */
  types: Room["type"][];
  features: string[];
  transit: boolean;
  utilities: boolean;
};
