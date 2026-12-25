import type { Metadata } from "next";
import Link from "next/link";
import { TEXT_LINK, TextPage } from "@/components/legal/page";

export const metadata: Metadata = { title: "Community guidelines", description: "How we look after each other on findyourhomie." };

export default function GuidelinesPage() {
  return (
    <TextPage title="Community guidelines" intro="A few simple rules that keep this a good place to find a home.">
      <section><h2>Be real</h2><p>Use your own name, photos and answers. One account each. Post only rooms you can really offer, at the real price, with photos of the real place.</p></section>
      <section><h2>Be kind</h2><p>No harassment, threats, hate or sexual messages. If someone isn&apos;t interested, leave it there. This isn&apos;t a dating app.</p></section>
      <section><h2>Be fair</h2><p>Everyone deserves a home. Don&apos;t turn people away because of race, religion, caste, colour, where they&apos;re from, disability, sexual orientation, gender identity, family or age. When you share your own home you can look for someone who lives the way you do. Whole places must follow human rights law, with no exceptions.</p></section>
      <section><h2>Be safe</h2><p>Never ask for money before someone has seen the place. Don&apos;t post phone numbers, emails or exact addresses on profiles, listings or stories. Only share photos of people who are happy to be seen.</p></section>
      <section><h2>What happens if someone breaks these</h2><p>We read every report. We may take something down, or pause or close an account. If we got it wrong, <Link href="/help" className={TEXT_LINK}>tell us</Link> and a person will look again.</p></section>
    </TextPage>
  );
}
