// Made-up people and homes for the design phase. Replaced by Supabase later.
import type { Chat, Homie, SampleHomie, IncomingRequest, Room, SentRequest, Story } from "./types";

export const ME: SampleHomie = {
  id: "me",
  name: "Aarav",
  age: 24,
  role: "New grad, junior developer",
  area: "Brampton",
  spots: [{ city: "brampton", lat: 43.686, lng: -79.76 }],
  budget: [700, 950],
  moveIn: "Feb 1",
  match: 100,
  verified: false, // So the blue tick offer shows. It hides for anyone verified.
  headline: "Chai's always on. Dishes never wait.",
  bio: "I'm the roommate who always has chai going and never leaves dishes in the sink.",
  lifestyle: ["veg", "gujarati", "hindi", "english", "early", "tidy", "smokefree", "chai", "wfh"],
  habits: { work: "home", bedtime: "early", tidiness: "super", guests: "sometimes", smoking: "neither", pets: "happy" },
  look: { face: "oval", expression: "smile", skin: "#c68b62", hair: "short", hairColor: "#2a1c18", outfit: "hoodie", top: "#007c7c", backdrop: "#ffd9cc", turn: 5, beard: "stubble" },
};

export const HOMIES: SampleHomie[] = [
  {
    id: "diya", gender: "woman", name: "Diya", age: 23, role: "Nursing student, Humber", area: "Etobicoke", spots: [{ city: "toronto", lat: 43.654, lng: -79.567 }],
    budget: [750, 900], moveIn: "Feb 1", match: 94, verified: true,
    headline: "Dal dhokli Sundays and a clean kitchen.",
    photo: { src: "/mock/homie-meadow.jpg", hue: 263, focus: "50% 25%" },
    bio: "My perfect Sunday is dal dhokli, a clean kitchen and a long call with my nani.",
    lifestyle: ["veg", "gujarati", "hindi", "english", "early", "tidy", "chai", "cooks", "smokefree", "out"],
    habits: { work: "out", bedtime: "early", tidiness: "super", guests: "sometimes", smoking: "neither", pets: "happy" },
    look: { face: "heart", expression: "grin", skin: "#d3a077", hair: "long", hairColor: "#33201a", outfit: "kurta", top: "#d9584a", backdrop: "#a4d4cf", turn: -4, earrings: true, softBrows: true },
  },
  {
    id: "harman", gender: "man", name: "Harman", age: 25, role: "Civil engineer in training", area: "Brampton", spots: [{ city: "brampton", lat: 43.686, lng: -79.76 }],
    budget: [800, 1000], moveIn: "Jan 15", match: 88, verified: true,
    headline: "First to shovel, first to make paratha.",
    bio: "I'm the roommate who shovels the driveway first and makes paratha after.",
    lifestyle: ["veg", "punjabi", "hindi", "english", "early", "gym", "chai", "smokefree", "out"],
    habits: { work: "out", bedtime: "early", tidiness: "enough", guests: "often", smoking: "neither", pets: "happy" },
    look: { face: "square", expression: "grin", skin: "#bd8259", hair: "turban", hairColor: "#c94a3b", outfit: "collar", top: "#2f6f8f", backdrop: "#ffe1a8", turn: 5, beard: "full" },
  },
  {
    id: "meera", gender: "woman", name: "Meera", age: 26, role: "UX designer, hybrid", area: "Port Credit", spots: [{ city: "mississauga", lat: 43.551, lng: -79.586 }],
    budget: [900, 1200], moveIn: "Mar 1", match: 82, verified: false,
    headline: "Plants, quiet mornings, board game nights.",
    photo: { src: "/mock/homie-straw-hat.jpg", hue: 128, focus: "72% 70%" },
    bio: "Plants on every windowsill. Quiet mornings, loud board game nights.",
    lifestyle: ["eggetarian", "tamil", "english", "quiet", "tidy", "smokefree", "pets", "mix"],
    habits: { work: "mix", bedtime: "midnight", tidiness: "super", guests: "sometimes", smoking: "drink", pets: "happy" },
    look: { face: "round", expression: "calm", skin: "#8f5b3a", hair: "curly", hairColor: "#1f1412", outfit: "crew", top: "#e9b949", backdrop: "#cfe8e4", turn: 4, glasses: "#7b3f2a", softBrows: true },
  },
  {
    id: "zain", gender: "man", name: "Zain", age: 22, role: "Computer science, Sheridan", area: "Mississauga", spots: [{ city: "mississauga", lat: 43.589, lng: -79.644 }],
    budget: [650, 850], moveIn: "Feb 1", match: 76, verified: true,
    headline: "Biryani Fridays. Everyone gets a plate.",
    photo: { src: "/mock/homie-beanie.jpg", hue: 83, focus: "10% 60%" },
    bio: "Biryani on Fridays, everyone gets a plate. Headphones on after ten.",
    lifestyle: ["halal", "urdu", "hindi", "english", "night", "relaxed", "cooks", "chai", "smokefree"],
    habits: { bedtime: "late", tidiness: "relaxed", guests: "often", smoking: "neither", pets: "none" },
    look: { face: "long", expression: "smirk", skin: "#e0b48c", hair: "fade", hairColor: "#2d1d17", outfit: "crew", top: "#4d7ea8", backdrop: "#ffe4d6", turn: -6, beard: "stubble" },
  },
  {
    id: "ananya", gender: "woman", name: "Ananya", age: 24, role: "Data analyst, downtown", area: "High Park", spots: [{ city: "toronto", lat: 43.647, lng: -79.464 }],
    budget: [950, 1300], moveIn: "Feb 15", match: 71, verified: true,
    headline: "I label leftovers and love lake walks.",
    bio: "Looking for a homie who labels leftovers and is up for a walk by the lake.",
    lifestyle: ["nonveg", "bengali", "hindi", "english", "social", "relaxed", "cooks", "chai", "smokefree", "out"],
    habits: { work: "out", bedtime: "midnight", tidiness: "relaxed", guests: "hosting", smoking: "drink", pets: "have" },
    look: { face: "round", expression: "laugh", skin: "#b97a4f", hair: "wavy", hairColor: "#4a2a1e", outfit: "crew", top: "#8c5a9e", backdrop: "#ffd9cc", turn: 6, earrings: true, softBrows: true },
  },
  {
    id: "rohit", gender: "man", name: "Rohit", age: 27, role: "Pharmacist", area: "Erin Mills", spots: [{ city: "mississauga", lat: 43.55, lng: -79.7 }],
    budget: [800, 1100], moveIn: "Mar 1", match: 67, verified: false,
    headline: "Early shifts and a grocery spreadsheet.",
    bio: "Early shifts, early dinners. I keep a spreadsheet for shared groceries and I'm proud of it.",
    lifestyle: ["eggetarian", "telugu", "english", "early", "quiet", "gym", "smokefree", "out"],
    habits: { work: "out", bedtime: "early", tidiness: "enough", guests: "rarely", smoking: "neither" },
    look: { face: "long", expression: "calm", skin: "#7d4e31", hair: "short", hairColor: "#191110", outfit: "collar", top: "#3f7a5c", backdrop: "#bfe0db", turn: -5, glasses: "#2b1d1a", beard: "full" },
  },
];


const DRAWN_ROOMS: Room[] = [
  {
    id: "r1", title: "Sunny room, veg kitchen", type: "Private room", area: "Bramalea, Brampton", spot: { city: "brampton", lat: 43.716, lng: -79.72 },
    price: 850, utilities: true, moveIn: "Feb 1", lease: "8 months", transit: "6 min walk to Züm",
    features: ["Furnished", "Laundry", "Parking"],
    household: ["diya", "harman"],
    lifestyle: ["veg", "gujarati", "hindi", "tidy", "smokefree"], match: 93,
    photo: { src: "/mock/room-sunny.jpg", focus: "50% 60%" },
    look: { wall: "#ffe3d6", floor: "#e2b98f", blanket: "#007c7c", accent: "#ff6b5b", extra: "lights" },
  },
  {
    id: "r2", title: "Quiet room by Square One", type: "Private room", area: "City Centre, Mississauga", spot: { city: "mississauga", lat: 43.593, lng: -79.642 },
    price: 950, utilities: true, moveIn: "Jan 15", lease: "12 months", transit: "4 min walk to terminal",
    features: ["Private bath", "Gym", "Desk"],
    household: ["meera"],
    lifestyle: ["eggetarian", "english", "tamil", "quiet", "mix", "tidy", "smokefree"], match: 86,
    photo: { src: "/mock/room-desk.jpg", focus: "50% 60%" },
    look: { wall: "#cfe8e4", floor: "#d9b48a", blanket: "#ff8a78", accent: "#f3c34f", extra: "desk" },
  },
  {
    id: "r3", title: "Basement near Sheridan", type: "Basement unit", area: "Fletcher's Creek, Brampton", spot: { city: "brampton", lat: 43.672, lng: -79.777 },
    price: 720, utilities: true, moveIn: "Feb 1", lease: "4 months", transit: "10 min bus to campus",
    features: ["Own entrance", "Furnished", "Wi-Fi"],
    household: ["zain", "harman"],
    lifestyle: ["halal", "hindi", "urdu", "punjabi", "relaxed", "cooks", "chai", "smokefree"], match: 78,
    photo: { src: "/mock/room-basement.jpg", focus: "50% 60%" },
    look: { wall: "#ffe9bd", floor: "#c99b72", blanket: "#3f7fb5", accent: "#007c7c", extra: "plant" },
  },
  {
    id: "r4", title: "One bedroom near Kipling", type: "Whole apartment", area: "Islington, Etobicoke", spot: { city: "toronto", lat: 43.645, lng: -79.524 },
    price: 1950, utilities: false, moveIn: "Mar 1", lease: "12 months", transit: "7 min walk to subway",
    features: ["Balcony", "Dishwasher", "Locker"],
    household: [], lifestyle: [], match: null,
    photo: { src: "/mock/apartment.jpg", focus: "50% 60%" },
    look: { wall: "#e3efe9", floor: "#d6ae84", blanket: "#8c5a9e", accent: "#ff6b5b", extra: "sofa" },
  },
  {
    id: "r5", title: "Shared room, big kitchen", type: "Shared room", area: "Malton, Mississauga", spot: { city: "mississauga", lat: 43.715, lng: -79.64 },
    price: 550, utilities: true, moveIn: "Jan 15", lease: "Month to month", transit: "5 min walk to GO",
    features: ["Meals together", "Laundry", "Wi-Fi"],
    household: ["harman", "rohit", "zain"],
    lifestyle: ["nonveg", "punjabi", "hindi", "english", "social", "cooks", "chai", "smokefree"], match: 64,
    photo: { src: "/mock/room-shared.jpg", focus: "50% 60%" },
    look: { wall: "#ffd9cc", floor: "#dcb288", blanket: "#f3c34f", accent: "#007c7c", extra: "plant" },
  },
];

export const ROOMS: Room[] = DRAWN_ROOMS.map((r) => ({ ...r, sample: true }));

export const CHATS: Chat[] = [
  { id: "c1", homieId: "diya", kind: "homie", last: "Haha yes, chai before anything else", time: "2m", unread: 2 },
  { id: "c2", homieId: "harman", kind: "homie", last: "Saturday works! Want to meet at the library?", time: "1h", unread: 0 },
  { id: "c3", homieId: "meera", kind: "room", last: "The room gets sun until about four", time: "3h", unread: 1 },
  { id: "c4", homieId: "zain", kind: "room", last: "Yep, Wi-Fi is included", time: "Mon", unread: 0 },
];

export const NEW_MATCHES = ["ananya", "rohit"];

const pair = (...ids: string[]): Pick<Story, "names" | "people" | "sample"> => { const people: Homie[] = ids.map(homieById); return { names: people.map((p) => p.name).join(" and "), people, sample: true }; };
const DRAWN_STORIES: (Omit<Story, "names"> & { homieIds: string[] })[] = [
  {
    id: "s1", homieIds: ["diya", "ananya"], title: "Two strangers, one pressure cooker", city: "Etobicoke",
    body: "We matched over veg kitchens. Eight months later we host Sunday thali for the whole floor.",
    tags: ["Chai buddies", "Veg kitchen"], likes: 128,
    photo: { src: "/mock/story-kitchen.jpg", alt: "A bright shared kitchen", focus: "50% 55%" },
  },
  {
    id: "s2", homieIds: ["harman", "zain"], title: "Our first Diwali away from home", city: "Brampton",
    body: "Neither of us wanted to spend it alone. We ended up with nine people and forty diyas.",
    tags: ["Diwali at home", "Big table"], likes: 214,
    photo: { src: "/mock/story-diya.jpg", alt: "A small lamp glowing in someone's hand", focus: "50% 80%" },
  },
  {
    id: "s3", homieIds: ["meera", "rohit"], title: "Quiet hours actually work", city: "Mississauga",
    body: "He starts at six, I log off at six. One shared calendar keeps the whole place calm.",
    tags: ["WFH homies"], likes: 76,
    photo: { src: "/mock/story-desk.jpg", alt: "A tidy desk by a big window", focus: "50% 55%" },
  },
];

export const STORIES: Story[] = DRAWN_STORIES.map(({ homieIds, ...s }) => ({ ...s, ...pair(...homieIds) }));

export function homieById(id: string) { return HOMIES.find((h) => h.id === id)!; }
export const roomById = (id: string) => ROOMS.find((r) => r.id === id)!;

const MY_LISTING = "Spare room near Bramalea GO";
const HOURS = 60;

export const INCOMING_REQUESTS: IncomingRequest[] = [
  { id: "q1", homie: { ...homieById("zain"), sample: true }, listing: MY_LISTING, note: "Co-op at Sheridan from February. Happy to cook!", time: { minutesLeft: 3 * HOURS + 20 } },
  { id: "q2", homie: { ...homieById("ananya"), sample: true }, listing: MY_LISTING, note: "New job downtown, home most evenings.", time: { minutesLeft: 41 * HOURS + 5 } },
];

export const SENT_REQUESTS: SentRequest[] = [
  { id: "t1", room: roomById("r2"), status: "accepted", time: { minutesLeft: 0 } },
  { id: "t2", room: roomById("r1"), status: "pending", time: { minutesLeft: 26 * HOURS + 40 } },
  { id: "t3", room: roomById("r5"), status: "closed", time: { minutesLeft: 0 } },
];
