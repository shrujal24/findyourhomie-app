"use client";

import type { LifestyleId } from "@/lib/lifestyle";
import eggetarian from "../../../designs/04-onboarding/assets/food/eggetarian.png";
import halal from "../../../designs/04-onboarding/assets/food/halal.png";
import jain from "../../../designs/04-onboarding/assets/food/jain.png";
import nonveg from "../../../designs/04-onboarding/assets/food/non-veg.png";
import vegan from "../../../designs/04-onboarding/assets/food/vegan.png";
import veg from "../../../designs/04-onboarding/assets/food/vegetarian.png";
import { Homie } from "./homie";
import { LifestyleQuestion, type Option } from "./lifestyle-question";
import type { StepProps } from "./step";

// Food choices only. Nothing here asks about, stores or guesses anyone's religion or caste.
export const FOOD_OPTIONS: Option<LifestyleId>[] = [
  { id: "veg", label: "Vegetarian", art: veg },
  { id: "eggetarian", label: "Eggetarian", art: eggetarian },
  { id: "jain", label: "Jain", art: jain },
  { id: "halal", label: "Halal", art: halal },
  { id: "nonveg", label: "Non-veg", art: nonveg },
  { id: "vegan", label: "Vegan", art: vegan },
];

type Props = Pick<StepProps, "onBack" | "onSkip" | "onContinue" | "saving" | "problem" | "progress" | "label"> & { value: LifestyleId[]; onChange: (value: LifestyleId[]) => void };

/** Optional: Continue with nothing picked is an answer too. */
export function FoodQuestion(props: Props) {
  return <LifestyleQuestion title="What do you eat?" hint="Pick all that fit." mode="multiple" options={FOOD_OPTIONS} foot={<Homie cheer={props.value} />} {...props} />;
}
