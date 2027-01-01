import { ChevronDown } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { HelpForm } from "@/components/legal/help-form";
import { TEXT_LINK, TextPage } from "@/components/legal/page";
import { getDb } from "@/lib/db";

export const metadata: Metadata = { title: "Help", description: "Answers and safety tips for finding a room and a homie." };

const QUESTIONS = [
  ["Who can see my profile?", "People with an account, once you've finished your basics. They see your first name, age, main photo, areas, budget, move-in date, lifestyle answers and one line in your words. Your other photos and lines show on your full profile. Your date of birth, work, commute and email stay private."],
  ["Why can't anyone see me?", "Your profile needs a first name, birthday, what you're looking for, and an area. Your looking status in Me also hides you when it's set to “Found my homie”."],
  ["What happens when I tap Homie?", "We tell them, and you show up in their Likes. If they say yes, your chat opens. If you pass on someone, they never hear about it."],
  ["How do I start a chat?", "Chats open when you and a homie both say yes, or when a room's owner accepts your request."],
  ["How do room requests work?", "Swipe right on a room, or tap Request. The owner has 48 hours to answer. If they don't, it closes. You can ask about 15 rooms a day, and ask about the same one again after 30 days."],
  ["Is my address private?", "Yes. We only ask for a city and a neighbourhood. Share the address in a chat when you're ready."],
  ["What does the match percentage mean?", "How alike your answers are: food, sleep, tidiness, guests, languages, budget and area. It's a start for a conversation, not a promise."],
  ["How do I get notifications on my phone?", "Open Me, Settings, then turn on Phone notifications. On an iPhone, add the app to your home screen first and open it from there."],
  ["How do I hide or delete my account?", "Open Me, then Looking status to hide. To delete everything for good, open Me, Settings, then Delete my account."],
];
const SAFETY = [
  "See the place before you pay anything, in person or on a live video call.", "Never send money to hold a room you haven't seen, and be careful with e-transfers to people you haven't met.",
  "Meet somewhere public first, and tell a friend where you're going.", "Get the agreement in writing before you hand over a deposit.", "If a price looks too good, or someone rushes you, stop and report it.",
  "Keep your SIN, bank details and passport photos to yourself in a chat.",
];

export default function HelpPage() {
  return (
    <TextPage title="How can we help?" intro="Quick answers, and how to stay safe while you look.">
      <section>
        <h2>Questions</h2>
        <div className="divide-y divide-line overflow-hidden rounded-card bg-surface shadow-card">
          {QUESTIONS.map(([question, answer]) => (
            <details key={question} className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 font-semibold focus-visible:-outline-offset-3 [&::-webkit-details-marker]:hidden">{question}<ChevronDown size={20} className="shrink-0 transition-transform duration-fast group-open:rotate-180" aria-hidden="true" /></summary>
              <p className="px-4 pb-4">{answer}</p>
            </details>
          ))}
        </div>
      </section>
      <section id="safety">
        <h2>Stay safe</h2>
        <ul>{SAFETY.map((tip) => <li key={tip}>{tip}</li>)}</ul>
        <p>In danger right now? Call 911. Lost money to a scam? Tell your bank, then the Canadian Anti-Fraud Centre at 1-888-495-8501.</p>
        <p>You can block or report anyone from their profile or your chat, and report a listing or a story where you see it. They won&apos;t know it was you.</p>
      </section>
      <section>
        <h2>Write to us</h2>
        <Suspense fallback={<div className="h-45" />}><Ask /></Suspense>
      </section>
    </TextPage>
  );
}
/** Only for people with an account, so we know who to answer. */
async function Ask() {
  await connection();
  const db = await getDb();
  return "problem" in db ? <p><Link href="/log-in" className={TEXT_LINK}>Log in</Link> to send us a message, so we know who to answer.</p> : <HelpForm />;
}
