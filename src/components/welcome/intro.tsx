import { BadgeCheck } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { buttonClass } from "@/components/ui/button";

// Made up, and labelled "Examples" on the screen.
const PEOPLE = [["ananya", "Ananya", "Brampton"], ["sam", "Sam", "Toronto"], ["harpreet", "Harpreet", "Mississauga"], ["emma", "Emma", "Oakville"], ["kavya", "Kavya", "Etobicoke"], ["dev", "Dev", "Brampton"], ["chloe", "Chloe", "Mississauga"], ["simran", "Simran", "Milton"], ["jake", "Jake", "Etobicoke"], ["rohan", "Rohan", "Toronto"]] as const;
const HOMES = [["room-sunny", "Bright room", 850, "simran"], ["apartment", "Whole apartment", 2100, "rohan"], ["room-desk", "Room with a desk", 780, "ananya"], ["room-basement", "Basement unit", 1250, "harpreet"]] as const;

/**
 * Shows once each time someone signed out opens the app. It is plain HTML with this small script, not React, so it is there
 * from the first frame. The heading, chosen tab and button take the logo's green (Shrujal's choice). Its buttons work before the app's code has loaded. It flips between the tabs until one is chosen.
 */
const SCRIPT = `(function () {
  var html = document.documentElement, KEY = "fyh-intro";
  try { if (sessionStorage.getItem(KEY)) return; } catch (e) { return; }
  html.dataset.intro = "";
  var intro = document.getElementById("intro"), pics = intro.querySelectorAll("img"), tabs = intro.querySelectorAll("input"), touched = false, bar = document.createElement("meta"), first = document.querySelector("meta[name=theme-color]");
  bar.name = "theme-color"; bar.content = "white";
  if (html.dataset.launch !== undefined && first) first.after(bar); else document.head.prepend(bar);
  // While it is hidden the pictures are lazy, so nobody downloads them for nothing. Now all of them are wanted.
  for (var n = 0; n < pics.length; n++) pics[n].loading = "eager";
  function under(on) { var w = document.getElementById("welcome"); if (w) w.inert = on; }
  under(true); document.addEventListener("DOMContentLoaded", function () { if (html.dataset.intro === "") under(true); });
  // Five seconds of actually seeing a tab: the count starts again after the launch animation and after the app was hidden.
  var seen = Date.now();
  var timer = setInterval(function () {
    if (touched || html.dataset.launch !== undefined || document.hidden) { seen = Date.now(); return; }
    if (Date.now() - seen < 5000) return;
    seen = Date.now(); tabs[tabs[0].checked ? 1 : 0].checked = true;
  }, 100);
  intro.addEventListener("change", function () { touched = true; });
  intro.querySelector("button").addEventListener("click", function () {
    if (html.dataset.intro === "out") return;
    try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
    clearInterval(timer); bar.remove(); under(false); html.dataset.intro = "out";
    setTimeout(function () { delete html.dataset.intro; }, 300);
  });
})()`;

export function Intro() {
  return (
    <>
      <section id="intro" aria-labelledby="intro-title" className="intro fixed inset-0 z-30 flex-col items-center overflow-x-clip overflow-y-auto bg-surface pt-[calc(env(safe-area-inset-top)+24px)] pb-[max(24px,env(safe-area-inset-bottom))] text-center">
        <Logo size={44} />
        <div className="flex w-full flex-1 shrink-0 flex-col items-center justify-center py-4">
          <div role="radiogroup" aria-label="Show examples of" className="relative grid grid-cols-2 rounded-full border border-line bg-surface p-1 shadow-sticker">
            <span aria-hidden="true" className="intro-pill absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-logo" />
            {["people", "homes"].map((tab, i) => (
              <label key={tab} className="relative grid min-h-11 min-w-28 cursor-pointer place-items-center rounded-full px-4 font-display font-semibold capitalize transition-colors duration-base has-checked:font-bold has-checked:text-on-primary has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary">
                <input type="radio" name="intro" value={tab} defaultChecked={i === 0} className="absolute inset-0 size-full cursor-pointer appearance-none rounded-full outline-none" />{tab}
              </label>
            ))}
          </div>
          <div className="relative mt-6 h-[clamp(160px,31svh,380px)] w-[76vw] md:w-[84vw] md:max-w-4xl">
            <div className="intro-stage intro-people absolute inset-0 overflow-hidden">
              <Track className="flex h-full w-max" list="flex h-full">
                {PEOPLE.map(([photo, name, area]) => (
                  <li key={photo} className="relative mr-3 aspect-4/5 h-full overflow-hidden rounded-card">
                    <Image src={`/welcome/people/${photo}.webp`} alt="" fill sizes="320px" unoptimized className="object-cover" />
                    <p className="photo-veil absolute inset-x-0 bottom-0 px-4 pb-4 text-left font-display text-lead leading-tight font-bold text-surface [--fade:72px]">
                      <span className="flex items-center gap-1">{name}<BadgeCheck size={21} aria-label="Verified" className="shrink-0 fill-verified text-surface" /></span>
                      <span className="block text-small font-medium">{area}</span>
                    </p>
                  </li>
                ))}
              </Track>
            </div>
            <div className="intro-stage intro-homes absolute inset-y-0 left-1/2 w-[min(66vw,24rem)] -translate-x-1/2 overflow-hidden">
              <Track className="h-max" list="">
                {HOMES.map(([photo, title, price, owner]) => (
                  <li key={photo} className="relative mb-3 aspect-16/10 w-full overflow-hidden rounded-card">
                    <Image src={`/mock/${photo}.jpg`} alt="" fill sizes="416px" unoptimized className="object-cover" />
                    <div className="photo-veil absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 px-4 pb-4 text-left text-surface [--fade:72px]">
                      <p className="font-display text-lead leading-tight font-bold">{title}<span className="block text-small font-medium">${price.toLocaleString("en-CA")} a month</span></p>
                      <Image src={`/welcome/people/${owner}.webp`} alt="" width={40} height={40} unoptimized className="size-10 shrink-0 rounded-full border-2 border-surface object-cover object-top" />
                    </div>
                  </li>
                ))}
              </Track>
            </div>
          </div>
          <p className="mt-3 text-caption text-ink-soft">Examples, to show you around</p>
          <h2 id="intro-title" className="mt-4 max-w-xs px-(--gutter) text-heading leading-tight md:max-w-none md:text-display font-bold tracking-tight text-balance text-logo">Find your people, or your next home<span className="text-accent">.</span></h2>
        </div>
        <div className="w-[76vw] max-w-sm"><button type="button" className={`${buttonClass({ variant: "primary", size: "lg", full: true })} bg-logo! hover:brightness-95`}>Next</button></div>
      </section>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
    </>
  );
}

/** The list twice, end to end, so it can loop without a jump. Only the first is read out. */
function Track({ className, list, children }: { className: string; list: string; children: ReactNode }) {
  return <div className={`intro-track ${className}`}><ul className={list}>{children}</ul><ul aria-hidden="true" className={list}>{children}</ul></div>;
}
