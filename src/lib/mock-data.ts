// Made-up people and homes for the design phase. Replaced by Supabase later.
import type { Chat, Homie, Room, Story } from "./types";

export const ME: Homie = {
  id: "me",
  name: "Aarav",
  age: 24,
  role: "New grad, junior developer",
  area: "Brampton",
  budget: [700, 950],
  moveIn: "Feb 1",
  match: 100,
  verified: true,
  bio: "I'm the roommate who always has chai going and never leaves dishes in the sink.",
  lifestyle: ["veg", "gujarati", "hindi", "english", "early", "tidy", "wfh", "smokefree", "chai"],
  look: { skin: "#c98a5e", hair: "short", hairColor: "#2a1c18", top: "#007c7c", backdrop: "#ffd9cc", eyes: "open", smile: "soft", headphones: true },
};

export const HOMIES: Homie[] = [
  {
    id: "diya", name: "Diya", age: 23, role: "Nursing student, Humber", area: "Etobicoke",
    budget: [750, 900], moveIn: "Feb 1", match: 94, verified: true,
    bio: "My perfect Sunday is dal dhokli, a clean kitchen and a long call with my nani.",
    lifestyle: ["veg", "gujarati", "hindi", "english", "early", "tidy", "chai", "cooks", "smokefree"],
    look: { skin: "#d49a6a", hair: "long", hairColor: "#2b1a17", top: "#ff8a78", backdrop: "#a4d4cf", earrings: true },
  },
  {
    id: "harman", name: "Harman", age: 25, role: "Civil engineer in training", area: "Brampton",
    budget: [800, 1000], moveIn: "Jan 15", match: 88, verified: true,
    bio: "I'm the roommate who shovels the driveway first and makes paratha after.",
    lifestyle: ["veg", "punjabi", "hindi", "english", "early", "gym", "chai", "smokefree"],
    look: { skin: "#c68a5c", hair: "turban", hairColor: "#e0523f", top: "#064b4d", backdrop: "#ffe1a8", eyes: "open", beard: true },
  },
  {
    id: "meera", name: "Meera", age: 26, role: "UX designer, hybrid", area: "Port Credit",
    budget: [900, 1200], moveIn: "Mar 1", match: 82, verified: false,
    bio: "Plants on every windowsill. Quiet mornings, loud board game nights.",
    lifestyle: ["eggetarian", "tamil", "english", "wfh", "quiet", "tidy", "smokefree", "pets"],
    look: { skin: "#a86f48", hair: "curly", hairColor: "#241614", top: "#f3c34f", backdrop: "#cfe8e4", eyes: "open", smile: "soft", glasses: true },
  },
  {
    id: "zain", name: "Zain", age: 22, role: "Computer science, Sheridan", area: "Mississauga",
    budget: [650, 850], moveIn: "Feb 1", match: 76, verified: true,
    bio: "Biryani on Fridays, everyone gets a plate. Headphones on after ten.",
    lifestyle: ["halal", "urdu", "hindi", "english", "night", "relaxed", "cooks", "chai"],
    look: { skin: "#dba67a", hair: "curly", hairColor: "#33211b", top: "#3f7fb5", backdrop: "#ffe4d6", eyes: "open", headphones: true },
  },
  {
    id: "ananya", name: "Ananya", age: 24, role: "Data analyst, downtown", area: "High Park",
    budget: [950, 1300], moveIn: "Feb 15", match: 71, verified: true,
    bio: "Looking for a homie who labels leftovers and is up for a walk by the lake.",
    lifestyle: ["nonveg", "bengali", "hindi", "english", "social", "relaxed", "cooks", "pets"],
    look: { skin: "#c98d62", hair: "bob", hairColor: "#3b221b", top: "#8c5a9e", backdrop: "#ffd9cc", glasses: true, earrings: true },
  },
  {
    id: "rohit", name: "Rohit", age: 27, role: "Pharmacist", area: "Erin Mills",
    budget: [800, 1100], moveIn: "Mar 1", match: 67, verified: false,
    bio: "Early shifts, early dinners. I keep a spreadsheet for shared groceries and I'm proud of it.",
    lifestyle: ["eggetarian", "telugu", "english", "early", "quiet", "gym", "smokefree"],
    look: { skin: "#9c6641", hair: "short", hairColor: "#1f1513", top: "#e0523f", backdrop: "#bfe0db", smile: "soft", beard: true, glasses: true },
  },
];

const look = (id: string) => HOMIES.find((h) => h.id === id)!.look;

export const ROOMS: Room[] = [
  {
    id: "r1", title: "Sunny room, veg kitchen", type: "Private room", area: "Bramalea, Brampton",
    price: 850, utilities: true, moveIn: "Feb 1", lease: "8 months", transit: "6 min walk to Züm",
    features: ["Furnished", "Laundry in unit", "Parking"],
    household: [{ name: "Diya", look: look("diya") }, { name: "Harman", look: look("harman") }],
    lifestyle: ["veg", "gujarati", "hindi", "tidy", "smokefree"], match: 93,
    look: { wall: "#ffe3d6", floor: "#e2b98f", blanket: "#007c7c", accent: "#ff6b5b", extra: "lights" },
  },
  {
    id: "r2", title: "Quiet room by Square One", type: "Private room", area: "City Centre, Mississauga",
    price: 950, utilities: true, moveIn: "Jan 15", lease: "12 months", transit: "4 min walk to terminal",
    features: ["Private bath", "Gym", "Desk"],
    household: [{ name: "Meera", look: look("meera") }],
    lifestyle: ["eggetarian", "english", "tamil", "quiet", "wfh"], match: 86,
    look: { wall: "#cfe8e4", floor: "#d9b48a", blanket: "#ff8a78", accent: "#f3c34f", extra: "desk" },
  },
  {
    id: "r3", title: "Basement near Sheridan", type: "Basement unit", area: "Fletcher's Creek, Brampton",
    price: 720, utilities: true, moveIn: "Feb 1", lease: "4 months", transit: "10 min bus to campus",
    features: ["Own entrance", "Furnished", "Wi-Fi"],
    household: [{ name: "Zain", look: look("zain") }, { name: "Harman", look: look("harman") }],
    lifestyle: ["halal", "urdu", "punjabi", "relaxed", "cooks"], match: 78,
    look: { wall: "#ffe9bd", floor: "#c99b72", blanket: "#3f7fb5", accent: "#007c7c", extra: "plant" },
  },
  {
    id: "r4", title: "One bedroom near Kipling", type: "Whole apartment", area: "Islington, Etobicoke",
    price: 1950, utilities: false, moveIn: "Mar 1", lease: "12 months", transit: "7 min walk to subway",
    features: ["Balcony", "Dishwasher", "Locker"],
    household: [], lifestyle: [], match: null,
    look: { wall: "#e3efe9", floor: "#d6ae84", blanket: "#8c5a9e", accent: "#ff6b5b", extra: "sofa" },
  },
  {
    id: "r5", title: "Shared room, big kitchen", type: "Shared room", area: "Malton, Mississauga",
    price: 550, utilities: true, moveIn: "Jan 15", lease: "Month to month", transit: "5 min walk to GO",
    features: ["Meals together", "Laundry", "Wi-Fi"],
    household: [{ name: "Harman", look: look("harman") }, { name: "Rohit", look: look("rohit") }, { name: "Zain", look: look("zain") }],
    lifestyle: ["nonveg", "punjabi", "hindi", "social", "cooks"], match: 64,
    look: { wall: "#ffd9cc", floor: "#dcb288", blanket: "#f3c34f", accent: "#007c7c", extra: "plant" },
  },
];

export const CHATS: Chat[] = [
  { id: "c1", homieId: "diya", kind: "homie", last: "Haha yes, chai before anything else", time: "2m", unread: 2 },
  { id: "c2", homieId: "harman", kind: "homie", last: "Saturday works! Want to meet at the library?", time: "1h", unread: 0 },
  { id: "c3", homieId: "meera", kind: "room", last: "The room gets sun until about four", time: "3h", unread: 1 },
  { id: "c4", homieId: "zain", kind: "room", last: "Yep, Wi-Fi is included", time: "Mon", unread: 0 },
];

export const NEW_MATCHES = ["ananya", "rohit"];

export const STORIES: Story[] = [
  {
    id: "s1", homieIds: ["diya", "ananya"], title: "Two strangers, one pressure cooker", city: "Etobicoke",
    body: "We matched over veg kitchens. Eight months later we host Sunday thali for the whole floor.",
    tags: ["Chai buddies", "Veg kitchen"], likes: 128,
  },
  {
    id: "s2", homieIds: ["harman", "zain"], title: "Our first Diwali away from home", city: "Brampton",
    body: "Neither of us wanted to spend it alone. We ended up with nine people and forty diyas.",
    tags: ["Diwali at home", "Big table"], likes: 214,
  },
  {
    id: "s3", homieIds: ["meera", "rohit"], title: "Quiet hours actually work", city: "Mississauga",
    body: "He starts at six, I log off at six. One shared calendar keeps the whole place calm.",
    tags: ["WFH homies"], likes: 76,
  },
];

export const homieById = (id: string) => HOMIES.find((h) => h.id === id)!;
