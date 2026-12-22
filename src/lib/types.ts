import type { LifestyleId } from "./lifestyle";

export type HairStyle = "short" | "curly" | "long" | "bun" | "bob" | "turban";

/** Describes an illustrated homie. Stands in for a photo until uploads exist. */
export type HomieLook = {
  skin: string;
  hair: HairStyle;
  hairColor: string;
  top: string;
  backdrop: string;
  eyes?: "happy" | "open";
  smile?: "big" | "soft";
  glasses?: boolean;
  beard?: boolean;
  headphones?: boolean;
  earrings?: boolean;
};

export type Homie = {
  id: string;
  name: string;
  age: number;
  role: string;
  area: string;
  budget: [number, number];
  moveIn: string;
  match: number;
  verified: boolean;
  bio: string;
  lifestyle: LifestyleId[];
  look: HomieLook;
};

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
  price: number;
  utilities: boolean;
  moveIn: string;
  lease: string;
  transit: string;
  features: string[];
  /** People already living there. Empty for whole-unit listings. */
  household: { name: string; look: HomieLook }[];
  lifestyle: LifestyleId[];
  /** Whole units have no housemates to match with, so there is no score. */
  match: number | null;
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

export type Story = {
  id: string;
  homieIds: [string, string];
  title: string;
  body: string;
  city: string;
  tags: string[];
  likes: number;
};

export type Filters = {
  budget: [number, number];
  food: LifestyleId[];
  languages: LifestyleId[];
};
