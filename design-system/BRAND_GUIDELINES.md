# Brand guidelines

findyourhomie helps people in Canada find roommates they'll get along with, and a room to share. It
starts with South Asian students and new grads around Brampton, Mississauga and Toronto.

It should feel warm, trustworthy and calm: like a friend who knows the city. Not a dating app, and
not a rental board.

## Tagline and philosophy

- **Logo line:** "People who live like you do", no full stop. Under the wordmark wherever the full logo shows, such as the
  welcome screen and the splash. Outfit medium, forest green on light, white on forest green. Left-aligned beside
  the mark, centred when stacked. The app uses live text, at 12 px or more. For social posts and print, use the five
  `logo-*-tagline*` files in `public/brand/`. Left off the app icon and the round mark alone, where it can't be read.
- **Headline:** "Good rooms. Better roommates." Used on the website, the welcome screen and all
  marketing. Not repeated on functional screens, which get clear, context-specific headings.
- **Philosophy:** people first, properties second. Minimal by default, playful by purpose.
- **Feel:** a soothing, premium Gen Z lifestyle brand, not a software dashboard.

## Logo

- The logo is the lowercase "h" shaped like a house, in green #007D38 with a golden heart, in a white circle.
- Files are in `public/brand/`: `findyourhomie-logo.png` is the original at full size, `homie-mark.*` are the sizes the app
  uses. The shape comes from the first, teal logo, kept in `designs/05-forest/`.
- Never redraw, recolour, stretch or add effects to it. App icons show the h and its heart alone on pure white, without the circle (Shrujal, December 31).
- Wordmark: Outfit 800, one word, lowercase. On forest green: "findyour" white, "homie" gold. On white: "findyour" forest
  green, "homie" gold, as on green (Shrujal, December 31). This is for the logo only: other gold text can't be read on white.
- The People and Homes intro uses the logo green #007D38 for its heading, chosen tab and Next button (Shrujal, December 31).
- The welcome headline is the one place for bright green #00A04A ("Good rooms.") and a gold marker stroke behind forest
  green words ("Better roommates."). It is large text only: at small sizes this green is too light to read.

Generated mockups often change the logo: the first Welcome handoff has a house in a square, the second
a loose "h" with no circle. Those are mistakes, not brand changes. Always use the files.

## Colour

| Name | Hex | Role |
| --- | --- | --- |
| Forest green | #052B20 | Buttons, headings, text, the splash |
| Golden yellow | #FFB800 | The spark: the open tab, chosen chips, the edge of Homie, Request and Post, glass rims |
| White | #FFFFFF | Pages, cards, inputs |
| Mist | #EDF5F0 | Chosen tiles, quiet fills |
| Sage | #CBDED3 | Borders and tracks |

Green leads. Gold is a line or a small light, never a big fill, so it means something. No gradients, except the green one kept for the match score.

## Characters

Three friends in their twenties, South Asian, in a soft 3D style with warm light:

- a man in a teal hoodie, cream headphones round his neck
- a woman with long wavy hair, a cream sweater, sunglasses on her head
- a man with curly hair, round glasses and a coral hoodie

They appear on Welcome, onboarding, empty, success and error screens. Use supplied files only. Never
imitate them with CSS, SVG or generated 3D. They are illustrations, never shown as real members.

The drawn avatars in the app are a separate thing: a fallback for people without a photo.

The three together: `designs/01-welcome/assets/homies-trio.webp`, with the hoodies in our green and gold. `characters-welcome.png` is the original.

**Still needed:** each one alone, waist up, for onboarding and empty states. PNG or WebP with a
transparent background, at least 1200 px tall.

## Photos

Real people use real photos. Test photos in `public/mock/` are placeholders and never ship as
members. Rooms are shown as they are: natural light, no heavy filters.

## Voice

Short, friendly, plain English. Say what happened and what to do next.

- "You're offline. Check your Wi-Fi or data, then try again."
- "No rooms fit yet. Try a wider budget or fewer filters."

Use "homie" once on a screen at most, outside tab names. No slang that dates quickly, no guilt, no
false urgency. Never claim something worked until it did.
