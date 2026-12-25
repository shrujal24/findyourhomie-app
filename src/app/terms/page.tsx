import type { Metadata } from "next";
import Link from "next/link";
import { TEXT_LINK, TextPage } from "@/components/legal/page";

export const metadata: Metadata = { title: "Terms", robots: { index: false } };

export default function TermsPage() {
  return (
    <TextPage draft title="Terms of service" intro="The agreement between you and findyourhomie, in plain words.">
      <section><h2>Who can use it</h2><p>You need to be 18 or older, use your real details, and keep to our <Link href="/guidelines" className={TEXT_LINK}>community guidelines</Link>. Keep your password to yourself.</p></section>
      <section><h2>What we do, and don&apos;t</h2><p>We help people find rooms and homies. We aren&apos;t a landlord, an agent or a party to any lease. We don&apos;t check the identity of every person or visit any room, so please look after yourself: see the place, meet the person, and get the agreement in writing.</p></section>
      <section><h2>What you post</h2><p>It stays yours. By posting it you let us show it in the app and on shared links, so it can do its job. Only post what is true and what you have the right to share. We can take down anything that breaks these terms or the guidelines.</p></section>
      <section><h2>Rooms and the law</h2><p>If you post a room, you are responsible for following the law where it is, including tenancy and human rights law. For a whole place, you can&apos;t choose tenants by things the law protects, such as race, religion, family or age.</p></section>
      <section><h2>Money</h2><p>findyourhomie is free. We never collect rent or deposits. If anyone says a payment goes through us, it&apos;s a scam. Please report it.</p></section>
      <section><h2>Ending it</h2><p>You can delete your account any time in Settings. We may pause or close an account that breaks these terms or puts people at risk, and we&apos;ll say why.</p></section>
      <section><h2>If something goes wrong</h2><p>We work hard to keep the app running and safe, but we can&apos;t promise it is always available or free of mistakes. As far as the law allows, we aren&apos;t responsible for what other people do, or for deals made between users. Nothing here takes away rights the law gives you.</p></section>
      <section><h2>Changes</h2><p>If we change something that matters, we&apos;ll tell you in the app before it applies.</p></section>
    </TextPage>
  );
}
