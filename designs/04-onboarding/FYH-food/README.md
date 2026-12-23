# What do you eat?

Open index.html locally. This one-screen prototype works offline. The reference PNG is a 4× browser render. The six food PNGs, mascot and coral spark are independent files. The progress bar and tick use native HTML and CSS. The Back arrow is inline SVG. Fonts include their licences.

## Interaction contract

- Follow the latest board with Vegetarian and Non-veg checked in the visual fixture only. Start new profiles empty and restore saved selections for returning users. Use the application's existing food identifiers, mapping the six labels explicitly. Each answer toggles independently. Keep focus, selected ticks and a polite status for save errors.
- Continue submits the current selection once. Allow zero choices as an empty preference if supported. Distinguish clearing old preferences from Skip, which advances without overwriting existing data. Back returns to the prior actual step and retains current edits in the draft. On failure preserve selections and allow retry. Use existing loading and error conventions.
- preview.js emits fyh-step on the main element. Actions are back, skip and continue. Only continue supplies an array of selected values. The prototype has no network, database, next screen or routing.
- Treat Jain and Halal only as self-chosen food preferences. Keep the same privacy boundaries as other matching data.
- For reuse, configure the question, helper, options, icon URLs, optionality, selection mode, actual progress and callbacks. Use native radios for single-answer questions. Keep the original back and skip controls and allow longer labels to wrap.

## Visual checks

Use the 390 × 844 design, 24px edges, half-filled bar in this mockup, two equal columns with 14px gutters and full-tile touch targets. Selected tiles have a 2px teal edge, mint tint and visible tick. Leave unselected tiles white. Keep text and button solid. No logo, decorative glass, score, extra labels or status bar. Mascot peeks above Continue and disappears on short screens. Keep CTA in normal flow with safe-area clearance. Allow vertical scroll at short heights or larger type. Preserve one centered column on wider screens.

Motion uses a short scale on selection, fill change and CTA press. Respect reduced motion. The artwork carries no essential text. Keep it decorative. Test that icon, text and indicator each toggle the same checkbox exactly once.
