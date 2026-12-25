import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { Act, ReadChat, Suspend } from "@/components/admin/buttons";
import { ListWaiting, PageTrouble } from "@/components/shell/page-trouble";
import { buttonClass } from "@/components/ui/button";
import { When } from "@/components/ui/when";
import { call } from "@/lib/call";
import { REPORT_REASONS } from "@/lib/chat";
import { cn } from "@/lib/cn";
import { money } from "@/lib/filters";
import { areaOf } from "@/lib/places";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

const TABS = { overview: "Overview", reports: "Reports", people: "People", rooms: "Listings", stories: "Stories", help: "Help" };
type Tab = keyof typeof TABS;
type Search = { tab: Tab; q: string; done: boolean };

/** For Shrujal and Ajay only. The database refuses every one of these functions to anyone else. */
export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return <main className="mx-auto max-w-5xl px-(--gutter) py-8"><h1 className="mb-4 text-heading font-semibold">Admin</h1><Suspense fallback={<ListWaiting />}><Area searchParams={searchParams} /></Suspense></main>;
}
async function Area({ searchParams }: Pick<PageProps<"/admin">, "searchParams">) {
  await connection();
  const [params, account] = await Promise.all([searchParams, call("my_account")]);
  if ("problem" in account && account.problem !== "signed_out") return <PageTrouble problem="unavailable" what="this page" />;
  if ("problem" in account || !(account.data as { admin: boolean }).admin) notFound();
  const tab: Tab = typeof params.tab === "string" && params.tab in TABS ? (params.tab as Tab) : "overview", search: Search = { tab, q: typeof params.q === "string" ? params.q.slice(0, 80) : "", done: params.done === "1" };
  const View = VIEWS[tab];
  return (
    <>
      <nav aria-label="Admin" className="no-scrollbar mb-6 flex gap-2 overflow-x-auto">
        {(Object.keys(TABS) as Tab[]).map((t) => <Link key={t} href={`/admin?tab=${t}`} aria-current={t === tab ? "page" : undefined} className={cn("inline-flex min-h-11 shrink-0 items-center rounded-full px-4 font-semibold", t === tab ? "bg-primary text-on-primary" : "bg-surface")}>{TABS[t]}</Link>)}
        <Link href="/me" className="ml-auto inline-flex min-h-11 shrink-0 items-center px-2 font-semibold text-primary">Back to the app</Link>
      </nav>
      <View {...search} />
    </>
  );
}

const Row = ({ children }: { children: ReactNode }) => <li className="rounded-panel bg-surface p-4 shadow-card">{children}</li>;
const List = ({ children, none }: { children: ReactNode[]; none: string }) => (children.length ? <ul className="space-y-3">{children}</ul> : <p className="py-8 text-center text-ink-soft">{none}</p>);
const Note = ({ children }: { children: ReactNode }) => <p className="text-small break-words text-ink-soft">{children}</p>;
const Deeds = ({ children }: { children: ReactNode }) => <div className="mt-3 flex flex-wrap gap-2">{children}</div>;
async function read<T>(name: string, args?: Record<string, unknown>): Promise<T | null> { const answer = await call(name, args); return "problem" in answer ? null : (answer.data as T); }
const Broken = () => <PageTrouble problem="unavailable" what="this list" />;
const Find = ({ tab, q, label }: { tab: Tab; q: string; label: string }) => (
  <form action="/admin" className="mb-4 flex gap-2"><input type="hidden" name="tab" value={tab} /><input name="q" type="search" defaultValue={q} aria-label={label} placeholder={label} className="min-h-12 min-w-0 flex-1 rounded-field border border-line-strong bg-surface px-4 text-body" /><button type="submit" className={buttonClass({ variant: "secondary" })}>Search</button></form>
);

const COUNTS: Record<string, string> = { people: "Accounts", joined_week: "Joined this week", profiles: "With a name", matches: "Matches", rooms: "Open listings", requests: "Room requests", messages_day: "Messages, last 24 hours", stories: "Live stories", reports_open: "Reports to read", help_open: "Help messages to read" };
async function Overview() {
  const counts = await read<Record<string, number>>("admin_overview");
  if (!counts) return <Broken />;
  return <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">{Object.entries(COUNTS).map(([key, label]) => <div key={key} className="rounded-panel bg-surface p-4 shadow-card"><dt className="text-small text-ink-soft">{label}</dt><dd className="font-display text-heading font-semibold tabular-nums">{counts[key].toLocaleString("en-CA")}</dd></div>)}</dl>;
}

type Report = { id: string; created_at: string; reason: string; details: string | null; handled_at: string | null; reporter_name: string | null; reported: string | null; reported_name: string | null; reported_email: string | null; times: number; suspended: boolean; room: string | null; room_title: string | null; room_down: boolean | null; story: string | null; story_title: string | null; story_body: string | null; story_down: boolean | null; chat: boolean };
async function Reports({ done }: Search) {
  const reports = await read<Report[]>("admin_reports", { done });
  if (!reports) return <Broken />;
  return (
    <>
      <p className="mb-4"><Link href={done ? "/admin?tab=reports" : "/admin?tab=reports&done=1"} className="inline-flex min-h-11 items-center font-semibold text-primary">{done ? "Show open reports" : "Show handled reports"}</Link></p>
      <List none={done ? "Nothing handled yet." : "No reports to read."}>
        {reports.map((r) => (
          <Row key={r.id}>
            <p className="font-semibold">{REPORT_REASONS.find((x) => x.id === r.reason)?.label ?? r.reason}, about {r.reported_name ?? "someone"} <When at={r.created_at} className="text-small font-normal text-ink-soft" /></p>
            <Note>{r.reported_email}. Reported {r.times} {r.times === 1 ? "time" : "times"} in all. From {r.reporter_name ?? "someone who has left"}.</Note>
            {r.details && <p className="mt-2 rounded-control bg-surface-warm px-4 py-2 break-words">{r.details}</p>}
            {r.room && <p className="mt-2">Listing: <Link href={`/r/${r.room}`} className="font-semibold text-primary underline">{r.room_title}</Link>{r.room_down && " (taken down)"}</p>}
            {r.story && <p className="mt-2 break-words"><strong>{r.story_title}</strong>{r.story_down && " (taken down)"}<br />{r.story_body}</p>}
            <Deeds>
              {r.chat && <ReadChat report={r.id} name={r.reported_name ?? "Them"} />}
              {r.room && <Act what={r.room_down ? "show room" : "hide room"} target={r.room}>{r.room_down ? "Put listing back" : "Take listing down"}</Act>}
              {r.story && <Act what={r.story_down ? "show story" : "hide story"} target={r.story}>{r.story_down ? "Put story back" : "Take story down"}</Act>}
              {r.reported && (r.suspended ? <Act what="restore" target={r.reported}>Restore account</Act> : <Suspend target={r.reported} name={r.reported_name ?? "this person"} />)}
              {!r.handled_at && <Act main what="close report" target={r.id}>Mark as handled</Act>}
            </Deeds>
          </Row>
        ))}
      </List>
    </>
  );
}

type Person = { id: string; email: string; name: string | null; created_at: string; last_seen: string | null; rooms: number; times: number; suspended: string | null };
async function People({ q }: Search) {
  const people = await read<Person[]>("admin_people", { search: q });
  return (
    <>
      <Find tab="people" q={q} label="Name or email" />
      {!people ? <Broken /> : <List none="Nobody found.">{people.map((p) => (
        <Row key={p.id}>
          <p className="font-semibold">{p.name ?? "No name yet"}{p.suspended !== null && <span className="ml-2 rounded-full bg-surface-warm px-3 py-1 text-small">Paused</span>}</p>
          <Note>{p.email}. Joined <When at={p.created_at} />{p.last_seen && <>, last login <When at={p.last_seen} /></>}. {p.rooms} listings, {p.times} reports.</Note>
          {p.suspended && <Note>Why: {p.suspended}</Note>}
          <Deeds>{p.suspended !== null ? <Act what="restore" target={p.id}>Restore account</Act> : <Suspend target={p.id} name={p.name ?? p.email} />}</Deeds>
        </Row>
      ))}</List>}
    </>
  );
}

type AdminRoom = { id: string; title: string; city: string; price: number; status: string; taken_down: boolean; created_at: string; owner_name: string | null; times: number };
async function Rooms({ q }: Search) {
  const rooms = await read<AdminRoom[]>("admin_rooms", { search: q });
  return (
    <>
      <Find tab="rooms" q={q} label="Title or city" />
      {!rooms ? <Broken /> : <List none="No listings found.">{rooms.map((r) => (
        <Row key={r.id}>
          <p className="font-semibold">{r.taken_down ? r.title : <Link href={`/r/${r.id}`} className="text-primary underline">{r.title}</Link>}</p>
          <Note>{money(r.price)}, {areaOf(r.city)?.name}. By {r.owner_name ?? "someone"}, <When at={r.created_at} />. {r.taken_down ? "Taken down" : r.status}. {r.times} reports.</Note>
          <Deeds><Act what={r.taken_down ? "show room" : "hide room"} target={r.id}>{r.taken_down ? "Put back" : "Take down"}</Act></Deeds>
        </Row>
      ))}</List>}
    </>
  );
}

type AdminStory = { id: string; title: string; body: string; author_name: string | null; status: string; taken_down: boolean; created_at: string; times: number };
async function Stories() {
  const stories = await read<AdminStory[]>("admin_stories");
  if (!stories) return <Broken />;
  return <List none="No stories yet.">{stories.map((s) => <Row key={s.id}><p className="font-semibold">{s.title}</p><Note>By {s.author_name ?? "someone"}, <When at={s.created_at} />. {s.taken_down ? "Taken down" : s.status}. {s.times} reports.</Note><p className="mt-2 break-words">{s.body}</p><Deeds><Act what={s.taken_down ? "show story" : "hide story"} target={s.id}>{s.taken_down ? "Put back" : "Take down"}</Act></Deeds></Row>)}</List>;
}

type Ask = { id: string; words: string; created_at: string; name: string | null; email: string | null };
async function Help() {
  const asks = await read<Ask[]>("admin_help");
  if (!asks) return <Broken />;
  return <List none="No messages to read.">{asks.map((h) => <Row key={h.id}><p className="font-semibold">{h.name ?? "No name"} <When at={h.created_at} className="text-small font-normal text-ink-soft" /></p><p className="mt-2 break-words whitespace-pre-line">{h.words}</p><Deeds>{h.email && <a href={`mailto:${h.email}?subject=${encodeURIComponent("Your message to findyourhomie")}`} className={buttonClass({ variant: "secondary" })}>Answer {h.email}</a>}<Act main what="close help" target={h.id}>Mark as answered</Act></Deeds></Row>)}</List>;
}
const VIEWS: Record<Tab, (search: Search) => Promise<ReactNode>> = { overview: Overview, reports: Reports, people: People, rooms: Rooms, stories: Stories, help: Help };
