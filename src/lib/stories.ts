import { promptProblem, tidy } from "./onboarding/questions";
import { areaOf, type AreaId } from "./places";

/** Stories, as the phone and our server both know them. */
export const STORY_TAGS = [
  { id: "chai", label: "Chai buddies" }, { id: "veg", label: "Veg kitchen" }, { id: "festival", label: "Festival at home" }, { id: "cooking", label: "Cooking together" }, { id: "quiet", label: "Quiet home" },
  { id: "firsthome", label: "First home" }, { id: "study", label: "Study buddies" }, { id: "wfh", label: "WFH homies" }, { id: "pets", label: "Pet home" }, { id: "newcomer", label: "New to Canada" },
] as const;
export type StoryTag = (typeof STORY_TAGS)[number]["id"];
export const TAG_MAX = 3;
export const STORY_TITLE = { min: 3, max: 60 };
export const STORY_BODY = { min: 10, max: 600 };

export type StoryDraft = { id: string; title: string; body: string; city: AreaId | null; tags: StoryTag[]; homie: string | null };
export const storyText = (body: unknown) => (typeof body === "string" ? body.replace(/[^\S\n]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, STORY_BODY.max).trim() : "");
/** What still needs fixing, for each field. */
export function storyProblems({ title, body, city }: Pick<StoryDraft, "title" | "body" | "city">) {
  const heading = tidy(title, STORY_TITLE.max), words = storyText(body);
  return {
    title: heading.length < STORY_TITLE.min ? "Give it a short title." : promptProblem(heading),
    body: words.length < STORY_BODY.min ? "Tell us a little more." : promptProblem(words),
    city: areaOf(city) ? undefined : "Pick a city from the list.",
  };
}
/** "waiting" is for the tagged homie to say yes, "hidden" is taken down by us. */
export type StoryStatus = "waiting" | "shown" | "declined" | "hidden";
export type PostStoryResult = "sent" | "gone" | "profile" | "too_many" | "signed_out" | "failed";
