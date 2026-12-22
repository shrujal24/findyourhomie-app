import { redirect } from "next/navigation";

// Becomes the logged-out landing page at launch. Until then, go straight to the app.
export default function HomePage() {
  redirect("/homies");
}
