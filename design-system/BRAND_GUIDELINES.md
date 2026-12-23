# Brand guidelines

findyourhomie helps people in Canada find roommates they'll get along with, and a room to share. It
starts with South Asian students and new grads around Brampton, Mississauga and Toronto.

It should feel warm, trustworthy and calm: like a friend who knows the city. Not a dating app, and
not a rental board.

## Tagline and philosophy

- **Logo line:** "People who live like you do", no full stop. Under the wordmark wherever the full logo shows, and on the
  splash. Outfit medium, deep teal on light, muted teal on deep teal, cream on teal. Left-aligned beside
  the mark, centred when stacked. The app uses live text, at 12 px or more. For social posts and print, use the five
  `logo-*-tagline*` files in `public/brand/`. Left off the app icon and the round mark alone, where it can't be read.
- **Headline:** "Good rooms. Better roommates." Used on the website, the welcome screen and all
  marketing. Not repeated on functional screens, which get clear, context-specific headings.
- **Philosophy:** people first, properties second. Minimal by default, playful by purpose.
- **Feel:** a soothing, premium Gen Z lifestyle brand, not a software dashboard.

## Logo

- The logo is the lowercase "h" shaped like a house, with a coral heart, in a teal circle.
- Files are in `public/brand/`: `logo-mark.png` for the app, `Findyourhomielogo.png` as the original.
- Never redraw, recolour, stretch or add effects to it.
- Wordmark: "findyour" in teal, "homie" in coral, Nunito 900, one word, lowercase.

Generated mockups often change the logo: the first Welcome handoff has a house in a square, the second
a loose "h" with no circle. Those are mistakes, not brand changes. Always use the files.

## Colour

| Name | Hex | Role |
| --- | --- | --- |
| Teal | #007C7C | The colour you tap |
| Deep teal | #064B4D | Headings and text |
| Coral | #FF6B5B | The spark: matches, hearts, one highlight |
| Cream | #FFF8EE | The room everything sits in |
| Muted teal | #A4D4CF | Quiet fills |
| White | #FFFFFF | Cards and inputs |

Teal leads. Coral is rare, so it means something: about one coral moment per screen. Avoid gradients.

#FF6B5B stays the brand coral. Large coral text on cream uses the `accent-text` role, #F65441, so it
can be read.

## Characters

Three friends in their twenties, South Asian, in a soft 3D style with warm light:

- a man in a teal hoodie, cream headphones round his neck
- a woman with long wavy hair, a cream sweater, sunglasses on her head
- a man with curly hair, round glasses and a coral hoodie

They appear on Welcome, onboarding, empty, success and error screens. Use supplied files only. Never
imitate them with CSS, SVG or generated 3D. They are illustrations, never shown as real members.

The drawn avatars in the app are a separate thing: a fallback for people without a photo.

The three together: `designs/01-welcome/assets/characters-welcome.png`.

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
