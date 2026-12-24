import type { LifestyleId } from "@/lib/lifestyle";
import type { Occupation } from "./questions";

/** The words for each answer, for places that only show them. */
export const OCCUPATION_NAMES: Record<Occupation, string> = { student: "Student", working: "Working", both: "Student and working", looking: "Looking for work" };
export const FOOD_NAMES: Partial<Record<LifestyleId, string>> = { veg: "Vegetarian", eggetarian: "Eggetarian", jain: "Jain", halal: "Halal", nonveg: "Non-veg", vegan: "Vegan" };
