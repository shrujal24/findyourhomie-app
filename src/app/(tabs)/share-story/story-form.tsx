"use client";

import { ImagePlus, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useChats } from "@/components/chat/store";
import { CitySearch } from "@/components/onboarding/city-search";
import { PageTrouble } from "@/components/shell/page-trouble";
import { Button, buttonClass, IconButton } from "@/components/ui/button";
import { PillSelect } from "@/components/ui/chips";
import { EmptyState } from "@/components/ui/feedback";
import { SelectField, TextArea, TextField } from "@/components/ui/fields";
import { newId } from "@/lib/new-id";
import { areaOf, type AreaId } from "@/lib/places";
import { shrinkPhoto } from "@/lib/shrink-photo";
import { postStory } from "@/lib/story-actions";
import { STORY_BODY, STORY_TAGS, STORY_TITLE, storyProblems, TAG_MAX, type PostStoryResult, type StoryTag } from "@/lib/stories";

const EMPTY = { title: "", body: "", city: null as AreaId | null, tags: [] as StoryTag[], homie: "" };
const PROBLEMS: Partial<Record<PostStoryResult, string>> = {
  gone: "You aren't matched with that homie any more. Pick someone else, or leave it as just you.", profile: "Add your first name to your profile first, so people know who's telling it.",
  too_many: "You've shared a lot of stories today. Try again tomorrow.", signed_out: "You've been signed out. Log in to share this.",
};
type Picture = { file: Blob; src: string };

export function StoryForm() {
  const { status, matches } = useChats(), form = useRef<HTMLFormElement>(null), input = useRef<HTMLInputElement>(null), id = useId();
  const [value, setValue] = useState(EMPTY);
  const [place, setPlace] = useState("");
  const [photo, setPhoto] = useState<Picture | null>(null);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [trouble, setTrouble] = useState<PostStoryResult | "photo" | "offline" | null>(null);
  const [done, setDone] = useState<{ mate?: string } | null>(null);
  // Kept between tries, so a lost connection never posts it twice.
  const story = useRef("");
  const wrong = storyProblems(value), show = tried ? wrong : { title: undefined, body: undefined, city: undefined };
  // Leaving after sharing starts the next one empty.
  useEffect(() => (done ? () => { setDone(null); setValue(EMPTY); setPlace(""); setPhoto(null); setTried(false); } : undefined), [done]);

  const people = matches.filter((m, i) => matches.findIndex((x) => x.homie.id === m.homie.id) === i).map((m) => m.homie);
  const patch = (change: Partial<typeof EMPTY>) => { setValue((v) => ({ ...v, ...change })); setTrouble(null); };

  async function choose(file: File) {
    setTrouble(null);
    try { const small = await shrinkPhoto(file); setPhoto({ file: small.file, src: URL.createObjectURL(small.file) }); story.current = ""; } catch { setTrouble("photo"); }
  }
  async function send() {
    setTried(true);
    const first = (["title", "body", "city"] as const).find((k) => wrong[k]);
    if (first) return form.current?.querySelector<HTMLElement>(`[data-part=${first}] :is(input, textarea)`)?.focus();
    if (!navigator.onLine) return setTrouble("offline");
    setBusy(true);
    story.current ||= newId();
    const data = new FormData();
    if (photo) data.set("photo", photo.file, "photo.jpg");
    const { homie, ...rest } = value;
    const answer = await postStory({ ...rest, homie: homie || null, id: story.current }, data).catch(() => "failed" as const);
    setBusy(false);
    if (answer !== "sent") return setTrouble(answer);
    story.current = "";
    setDone({ mate: people.find((p) => p.id === homie)?.name });
  }

  if (status === "visitor") return <PageTrouble problem="signed_out" what="and share stories" />;
  if (done) return <EmptyState title={done.mate ? "Sent to your homie" : "Your story is live"} body={done.mate ? `${done.mate} needs to say it's OK first. We'll tell you when they do.` : "Thank you. It helps the next person feel sure."} action={<Link href={done.mate ? "/me/stories" : "/stories"} className={buttonClass()}>{done.mate ? "See my stories" : "See it in Stories"}</Link>} />;

  return (
    <form ref={form} noValidate onSubmit={(e) => { e.preventDefault(); if (!busy) void send(); }} className="space-y-8">
      <p className="text-lead">How did you find your homie, or your home? Real stories help the next person.</p>
      <div data-part="title"><TextField label="Title" placeholder="We bonded over chai" maxLength={STORY_TITLE.max} value={value.title} onChange={(e) => patch({ title: e.target.value })} error={show.title} enterKeyHint="next" /></div>
      <div data-part="body"><label id={`${id}b`} className="mb-2 block font-display font-semibold">Your story</label><TextArea aria-labelledby={`${id}b`} rows={5} placeholder="What made it work?" value={value.body} onChange={(body) => patch({ body })} max={STORY_BODY.max} error={show.body} /></div>
      <div>
        <h2 className="mb-2 font-display font-semibold">Photo <span className="text-small font-normal">(optional)</span></h2>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Photo for your story" tabIndex={-1} className="hidden" onChange={(e) => { const [file] = e.target.files ?? []; e.target.value = ""; if (file) void choose(file); }} />
        {photo ? (
          <div className="relative w-fit">
            {/* eslint-disable-next-line @next/next/no-img-element -- straight from the person's own phone. */}
            <img src={photo.src} alt="Your photo" className="h-45 rounded-panel object-cover" />
            <IconButton label="Remove photo" className="absolute top-2 right-2" onClick={() => { setPhoto(null); story.current = ""; }}><X size={20} aria-hidden="true" /></IconButton>
          </div>
        ) : <Button variant="secondary" icon={<ImagePlus size={20} aria-hidden="true" />} onClick={() => input.current?.click()}>Add a photo</Button>}
        <p className="mt-2 text-small text-ink-soft">Everyone in it should be happy to be seen.</p>
      </div>
      <div data-part="city"><CitySearch label="City" text={place} error={show.city} onText={(text) => { setPlace(text); patch({ city: areaOf(text.trim().toLowerCase().replace(/ /g, "-"))?.id ?? null }); }} onPick={(city) => { setPlace(areaOf(city)!.name); patch({ city }); }} /></div>
      <PillSelect legend="What's it about?" hint={`Pick up to ${TAG_MAX}`} options={STORY_TAGS} value={value.tags} onChange={(v) => { if (v.length <= TAG_MAX) patch({ tags: STORY_TAGS.map((t) => t.id).filter((t) => v.includes(t)) }); }} />
      {people.length > 0 && <SelectField label="Who's it with?" hint="They have to say it's OK before anyone sees it." value={value.homie} onChange={(e) => patch({ homie: e.target.value })}><option value="">Just me</option>{people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</SelectField>}
      <div>
        <p className="mb-4 text-small text-ink-soft">Anyone can read stories, with your first name on them. You can delete yours any time.</p>
        <Button type="submit" size="lg" full loading={busy}>Share story</Button>
        <p role="alert" className="mt-3 min-h-5 text-center text-small text-danger">{trouble === "photo" ? "We couldn't open that photo. Try a different one." : trouble === "offline" ? "You're offline. Check your connection and try again." : trouble && (PROBLEMS[trouble] ?? "We couldn't share that. Your story is still here, so please try again.")}</p>
      </div>
    </form>
  );
}
