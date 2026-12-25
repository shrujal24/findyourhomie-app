"use client";

import "./globals.css";

/** The last resort, when even the frame around every page breaks. It can't use anything that frame provides. */
export default function GlobalError() {
  return (
    <html lang="en-CA">
      <body className="grid min-h-dvh place-items-center bg-canvas p-6 text-center text-ink">
        <title>Something went wrong | findyourhomie</title>
        <main><h1 className="text-heading font-semibold">Something went wrong</h1><p className="mt-2 mb-6">It&apos;s us, not you. Please reload the page.</p><button type="button" onClick={() => location.reload()} className="min-h-12 rounded-full bg-primary px-6 font-semibold text-on-primary">Reload</button></main>
      </body>
    </html>
  );
}
