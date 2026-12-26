// Tests what we read from pasted WhatsApp and Facebook posts. No browser and no build needed: npm run test:post
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

registerHooks({ resolve: (name, context, next) => { if (name.startsWith("@/")) name = new URL(`../src/${name.slice(2)}`, import.meta.url).href; if (/^(\.|file:)/.test(name)) { const url = new URL(name, context.parentURL); if (!existsSync(fileURLToPath(url))) name = `${url.href}.ts`; } return next(name, context); } });
const { readPost } = await import("../src/lib/read-post.ts");
const { promptProblem } = await import("../src/lib/onboarding/questions.ts");

const TODAY = "2026-12-26";
let failed = 0;
const check = (name, ok, detail = "") => { if (!ok) failed++; console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : ` (${JSON.stringify(detail)})`}`); };
/** Every listed answer must match, and `asks` names the steps with a question. */
function post(name, text, want, asks = [], more = () => true) {
  const got = readPost(text, TODAY), found = got?.found ?? {};
  const wrong = Object.keys(want).filter((k) => JSON.stringify(found[k]) !== JSON.stringify(want[k])).map((k) => `${k}: ${JSON.stringify(found[k])}`);
  check(name, got && !wrong.length && JSON.stringify(Object.keys(got.asks).sort()) === JSON.stringify([...asks].sort()) && more(got) && !promptProblem(found.about ?? ""), { wrong, asks: got?.asks, about: found.about, left: got?.left });
}
const on = (date, stay = null) => ({ when: "date", date, stay }), soon = (stay = null) => ({ when: "soon", date: "", stay });

post("a lease transfer in Montreal", `Beautiful large 4 1/2 available for lease transfer from Jan 1.
-Two Spacious rooms. Master bedroom has a powder room and balcony. 
-One full washroom. 
-Lots of storage space. 
- Large balcony with a beautiful view. 
- Heat, hotwater, stove and fridge are incuded. 
-One indoor parking spot.
-Frequent buses to Villa Maria and Vendome metro station.
-Lease ends June 30, 2027 which is possible to renewal.`,
{ kind: "apartment", city: "montreal", transit: "Frequent buses to Villa Maria and Vendome metro station", price: undefined, moving: on("2027-01-01", "medium"), features: ["parking", "balcony"], utilities: undefined }, ["place", "details"]);
post("a private room", "Private room for rent in Brampton near Bramalea GO. $750/month utilities included. Available Feb 1st. Vegetarian kitchen, no smoking. 2 girls already living. Call Priya 905-555-1234",
  { kind: "private", city: "brampton", area: "Bramalea", price: 750, utilities: true, moving: on("2027-02-01"), rules: ["nosmoking", "vegkitchen"], people: 2 }, [], (g) => !/555|Priya/.test(g.found.about) && g.left.includes("contact"));
post("a WhatsApp export with bold", "[12/20/26, 8:41 PM] Raj: *1 BHK basement available* in Mississauga\nRent: 1400 + utilities\nSeparate entrance, laundry\nImmediately available\n1 year lease",
  { kind: "basement", city: "mississauga", price: 1400, utilities: undefined, moving: soon("medium"), features: ["laundry", "entrance"] }, [], (g) => !/Raj|\*|8:41/.test(g.found.about));
post("shared room", "Sharing room available for boys in Scarborough, $450 per month including utilities and wifi. Available now. Month to month.", { kind: "shared", city: "scarborough", price: 450, utilities: true, moving: soon("unsure"), features: ["wifi"] });
post("a whole house keeps who out", "Whole house for rent in Milton. 3 bedrooms, 2 parking. $3,200. Families only, no students. Available March 1. First and last required.", { kind: "house", city: "milton", price: 3200, moving: on("2027-03-01"), features: ["parking"] }, [], (g) => !/famil|student/i.test(g.found.about) && g.left.includes("people"));
post("a faith is never part of it", "Room for rent in Ajax $700. Only Hindu tenants. Quiet home.", { kind: "private", price: 700 }, [], (g) => !/hindu/i.test(g.found.about) && /Quiet home/.test(g.found.about));
post("two rents are asked about", "2 rooms available in Oakville. Small one $800 and big one $950. Furnished.", { kind: "private", price: undefined, features: ["furnished"] }, ["details"]);
post("the deposit isn't the rent", "Room for rent in Guelph, $820 a month, $400 security deposit. Parking $50 extra. Unfurnished. No parking for trucks.", { price: 820, deposit: 400, features: undefined });
post("two cities are asked about", "Condo for lease, Vaughan / Markham. 2 bed 2 bath. $2.6k. Gym, dishwasher.", { kind: "apartment", city: undefined, price: 2600, features: ["dishwasher", "gym"] }, ["place"]);
post("what's near isn't where it is", "Studio in Mississauga, 20 min to Toronto. 1650$ all inclusive.", { kind: "apartment", city: "mississauga", price: 1650, utilities: true });
post("an unclear date is asked about", "Room available in Surrey from 02/03/2027 for $900", { city: "surrey", price: 900, moving: undefined }, ["details"]);
post("a clear one isn't", "Room available in Surrey from 25/02/2027 to 30/06/2027 for $900", { moving: on("2027-02-25", "short") });
post("a date just gone means now", "Room for rent in Calgary, available December 1, rent 650", { price: 650, moving: soon() });
post("a sublet", "Subletting my room in downtown Toronto January 5 to April 30. $1100, all utilities included. Private washroom, gym.", { kind: "sublet", city: "toronto", price: 1100, utilities: true, moving: on("2027-01-05", "short"), features: ["bath", "gym"] });
post("addresses stay out", "Private room for rent at 42 Maple Leaf Drive, Unit 5, Brampton L6P 1A2. $800.", { price: 800, city: "brampton" }, [], (g) => !/42|Maple|L6P/.test(g.found.about));
post("no parking, no laundry", "Room for rent, no parking, laundry not available, wifi included. $600 Windsor", { features: ["wifi"], price: 600 });
post("a room or the whole place", "Entire apartment or private room available in Ottawa.", { kind: undefined, city: "ottawa" }, ["type"]);
post("a 3½ with a room in it", "Private room in a 3½ in Verdun, $700", { kind: "private", city: "montreal", area: "Verdun", price: 700 }, ["place"]);
check("anything else is turned away", readPost("Happy birthday! See you at the party tonight.", TODAY) === null && readPost("https://facebook.com/groups/123/posts/456", TODAY) === null);
console.log(failed ? `${failed} failed` : "All posts are read right");
process.exit(failed ? 1 : 0);
