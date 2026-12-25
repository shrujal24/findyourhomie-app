import Image, { type StaticImageData } from "next/image";
import homie from "../../../designs/04-onboarding/assets/food/homie.png";
import armchair from "../../../designs/04-onboarding/assets/quiz/armchair.png";
import backpack from "../../../designs/04-onboarding/assets/quiz/backpack.png";
import bed from "../../../designs/04-onboarding/assets/quiz/bed.png";
import chaiTwo from "../../../designs/04-onboarding/assets/quiz/chai-two.png";
import chai from "../../../designs/04-onboarding/assets/quiz/chai.png";
import dog from "../../../designs/04-onboarding/assets/quiz/dog.png";
import moon from "../../../designs/04-onboarding/assets/quiz/moon.png";
import partyHats from "../../../designs/04-onboarding/assets/quiz/party-hats.png";

const ART = { armchair, backpack, bed, chai, chaiTwo, dog, homie, moon, partyHats } satisfies Record<string, StaticImageData>;
export type ClayArtName = keyof typeof ART;

/** One of our approved clay objects, for empty and happy moments. Its space is kept while it loads, and it lands once. */
export function ClayArt({ name, className = "size-32" }: { name: ClayArtName; className?: string }) {
  return <span aria-hidden="true" className={`relative block animate-lift ${className}`}><Image src={ART[name]} alt="" fill sizes="160px" loading="eager" className="object-contain" /></span>;
}
