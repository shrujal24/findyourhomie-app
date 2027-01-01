import type { Metadata } from "next";
import Link from "next/link";
import { TEXT_LINK, TextPage } from "@/components/legal/page";

export const metadata: Metadata = { title: "Privacy Policy", robots: { index: false } };

export default function PrivacyPage() {
  return (
    <TextPage draft title="Privacy policy" intro="What we keep about you, why, who sees it, and how to remove it.">
      <section>
        <h2>What we keep</h2>
        <ul>
          <li>Your email, and your password in a scrambled form we can&apos;t read. With Google sign-in we get your name and email from Google.</li>
          <li>Your profile: name, date of birth, gender, what you do, where and when you want to live, budget, food, languages, how you live, deal-breakers, photos and the lines you write.</li>
          <li>What you do here: who you pick or pass on, matches, messages, listings, room requests, saved rooms, stories, likes, blocks, reports and messages to us.</li>
        </ul>
      </section>
      <section>
        <h2>Why</h2>
        <p>To suggest people and rooms that fit you, to let you chat, and to keep people safe. We never ask your religion or caste, and we don&apos;t guess them from what you eat.</p>
      </section>
      <section>
        <h2>What other people see</h2>
        <ul>
          <li>People with an account can see your first name, age, photos, areas, budget, move-in date, lifestyle answers and the lines you write.</li>
          <li>If you tap Homie on someone, we tell them, so they can say yes. If you pass, we don&apos;t.</li>
          <li>They can filter by gender, but it isn&apos;t shown on your profile.</li>
          <li>Your email, date of birth, workplace and commute are never shown.</li>
          <li>Rooms and stories you post can be opened by anyone with the link. Without an account, a visitor sees the room but not who posted it. Stories show your first name.</li>
          <li>The owner of a whole place sees your first name, photo, budget, move-in date and note. Your age and how you live are left out.</li>
        </ul>
      </section>
      <section>
        <h2>Messages and reports</h2>
        <p>Chats are between you and the other person. If one of you reports the chat, our safety team may read its latest messages to understand what happened. Each time they do, it is written down.</p>
      </section>
      <section>
        <h2>Who helps us run it</h2>
        <p>Supabase stores accounts, data and photos. Vercel runs the website. Resend sends our emails. Google handles Google sign-in. If you turn on phone notifications, they reach you through your browser&apos;s maker, such as Apple or Google. They say who wrote, never what. Some of them may keep data outside Canada. If you let us use your location when you sign up, we never receive it. It only picks, on your phone, which cities to suggest. We don&apos;t sell your information, and there are no ads.</p>
      </section>
      <section>
        <h2>How long, and how to delete it</h2>
        <p>We keep your information while you have an account. In Me, Settings, you can delete your account, which removes your profile, photos, matches, chats, listings and stories straight away. Copies in backups can last a little longer. Records of reports may stay, to keep others safe.</p>
      </section>
      <section>
        <h2>Your choices</h2>
        <p>You can see and change your answers in Me, hide yourself with your looking status, and ask us for a copy of your information from <Link href="/help" className={TEXT_LINK}>Help</Link>. You can also complain to the Office of the Privacy Commissioner of Canada.</p>
      </section>
      <section><h2>Cookies</h2><p>Only the ones that keep you signed in. An unfinished listing is kept on your own phone until you post it.</p></section>
    </TextPage>
  );
}
