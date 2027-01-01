/** Provinces and cities someone can filter by. Coordinates are city centres, to two or three decimals. */
export const PROVINCES = [
  { id: "ON", name: "Ontario" },
  { id: "BC", name: "British Columbia" },
  { id: "AB", name: "Alberta" },
  { id: "MB", name: "Manitoba" },
  { id: "NS", name: "Nova Scotia" },
  { id: "QC", name: "Quebec" },
  { id: "SK", name: "Saskatchewan" },
] as const;
export type ProvinceId = (typeof PROVINCES)[number]["id"];
type Point = { lat: number; lng: number };

export const CITIES = [
  { id: "brampton", name: "Brampton", province: "ON", lat: 43.686, lng: -79.76 },
  { id: "mississauga", name: "Mississauga", province: "ON", lat: 43.589, lng: -79.644 },
  { id: "toronto", name: "Toronto", province: "ON", lat: 43.653, lng: -79.383 },
  { id: "ajax", name: "Ajax", province: "ON", lat: 43.851, lng: -79.02 },
  { id: "burlington", name: "Burlington", province: "ON", lat: 43.326, lng: -79.799 },
  { id: "caledon", name: "Caledon", province: "ON", lat: 43.875, lng: -79.737 },
  { id: "guelph", name: "Guelph", province: "ON", lat: 43.545, lng: -80.248 },
  { id: "hamilton", name: "Hamilton", province: "ON", lat: 43.256, lng: -79.871 },
  { id: "kingston", name: "Kingston", province: "ON", lat: 44.231, lng: -76.486 },
  { id: "kitchener", name: "Kitchener", province: "ON", lat: 43.452, lng: -80.493 },
  { id: "london", name: "London", province: "ON", lat: 42.984, lng: -81.246 },
  { id: "markham", name: "Markham", province: "ON", lat: 43.856, lng: -79.337 },
  { id: "milton", name: "Milton", province: "ON", lat: 43.518, lng: -79.877 },
  { id: "oakville", name: "Oakville", province: "ON", lat: 43.447, lng: -79.667 },
  { id: "oshawa", name: "Oshawa", province: "ON", lat: 43.897, lng: -78.866 },
  { id: "ottawa", name: "Ottawa", province: "ON", lat: 45.421, lng: -75.697 },
  { id: "pickering", name: "Pickering", province: "ON", lat: 43.838, lng: -79.087 },
  { id: "richmond-hill", name: "Richmond Hill", province: "ON", lat: 43.883, lng: -79.44 },
  { id: "vaughan", name: "Vaughan", province: "ON", lat: 43.837, lng: -79.508 },
  { id: "waterloo", name: "Waterloo", province: "ON", lat: 43.464, lng: -80.52 },
  { id: "whitby", name: "Whitby", province: "ON", lat: 43.898, lng: -78.942 },
  { id: "windsor", name: "Windsor", province: "ON", lat: 42.315, lng: -83.036 },
  { id: "burnaby", name: "Burnaby", province: "BC", lat: 49.249, lng: -122.981 },
  { id: "surrey", name: "Surrey", province: "BC", lat: 49.191, lng: -122.849 },
  { id: "vancouver", name: "Vancouver", province: "BC", lat: 49.283, lng: -123.121 },
  { id: "calgary", name: "Calgary", province: "AB", lat: 51.045, lng: -114.072 },
  { id: "edmonton", name: "Edmonton", province: "AB", lat: 53.546, lng: -113.494 },
  { id: "winnipeg", name: "Winnipeg", province: "MB", lat: 49.895, lng: -97.138 },
  { id: "halifax", name: "Halifax", province: "NS", lat: 44.649, lng: -63.575 },
  { id: "montreal", name: "Montreal", province: "QC", lat: 45.502, lng: -73.567 },
  { id: "regina", name: "Regina", province: "SK", lat: 50.445, lng: -104.619 },
  { id: "saskatoon", name: "Saskatoon", province: "SK", lat: 52.133, lng: -106.67 },
] as const satisfies (Point & { id: string; name: string; province: ProvinceId })[];
export type CityId = (typeof CITIES)[number]["id"];

/** Parts of Toronto people name instead of the city. */
const DISTRICTS = [
  { id: "etobicoke", name: "Etobicoke", lat: 43.654, lng: -79.567 },
  { id: "north-york", name: "North York", lat: 43.762, lng: -79.411 },
  { id: "scarborough", name: "Scarborough", lat: 43.773, lng: -79.258 },
] as const;
export type AreaId = CityId | (typeof DISTRICTS)[number]["id"];

/** Everywhere someone can say they want to live, or have a room. */
export const AREAS: { id: AreaId; name: string; note: string }[] = [
  ...DISTRICTS.map((d) => ({ ...d, note: "Toronto" })),
  ...CITIES.map(({ id, name, province }) => ({ id, name, note: PROVINCES.find((p) => p.id === province)!.name })),
];
/** Where we launch first, offered before anyone searches. */
export const NEARBY: AreaId[] = ["brampton", "mississauga", "etobicoke"];
export const areaOf = (id: string | null | undefined) => AREAS.find((a) => a.id === id);

/** Roughly where a home or person is: the middle of their neighbourhood, never an exact address. */
export type Spot = Point & { city: CityId };

/** Where an area is on the map. Parts of Toronto count as Toronto. */
export function spotOf(id: AreaId): Spot {
  const part = DISTRICTS.find((d) => d.id === id);
  const { lat, lng } = part ?? CITIES.find((c) => c.id === id)!;
  return { lat, lng, city: part ? "toronto" : (id as CityId) };
}

/** Where to look: everywhere (null), a whole province, or a city. */
export type PlaceId = ProvinceId | CityId | null;
/** How far from a city's centre to look, in km. 0 is the city only. */
export const DISTANCES = [0, 10, 25, 50, 100] as const;
export type Distance = (typeof DISTANCES)[number];

export const cityOf = (place: PlaceId) => CITIES.find((c) => c.id === place);

/** Kilometres in a straight line. */
export function kmBetween(a: Point, b: Point) {
  const rad = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** The closest places someone could pick, nearest first. Empty when we have nothing within a reasonable trip. */
export function areasNear(point: Point, most = 4, within = 80): AreaId[] {
  return AREAS.map(({ id }) => ({ id, km: kmBetween(point, spotOf(id)) })).filter(({ km }) => km <= within).sort((a, b) => a.km - b.km).slice(0, most).map(({ id }) => id);
}

/** A home inside the chosen city always counts, even at its edge, so a distance only ever adds places. */
export function isInPlace(spot: Spot, place: PlaceId, within: Distance) {
  if (!place) return true;
  const city = cityOf(place);
  if (!city) return cityOf(spot.city)?.province === place;
  return spot.city === city.id || kmBetween(spot, city) <= within;
}
