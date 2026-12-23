# Design: Pink Minimalist

Soft, calm, and personal, but never childish. Mostly white space with blush pink accents and a few organic shapes. It should feel like a quiet notebook, not a cartoon.

Tokens live in `src/theme/tokens.ts`. Components must use tokens only.

---

## 1. Color

### Light (default)
| Token | Hex | Use | Contrast on `bg` |
|---|---|---|---|
| `bg` | `#FFF8FA` | App background (blush white) | — |
| `surface` | `#FFFFFF` | Cards, sheets | — |
| `surfaceTint` | `#FCE8EF` | Selected chips, soft panels | — |
| `border` | `#F3DCE4` | Hairlines, card borders | — |
| `text` | `#3B2A31` | Primary text (warm plum-brown) | 12.9 ✅ |
| `textMuted` | `#7A6570` | Secondary text, captions | 5.1 ✅ |
| `primary` | `#C2416E` | Buttons, links, active tab, text accents | 4.7 ✅ |
| `onPrimary` | `#FFFFFF` | Text on primary buttons | 4.9 ✅ |
| `primaryDeep` | `#9C2F57` | Text on `surfaceTint` | 6.1 ✅ |
| `petal` | `#E57A9C` | **Decorative only**: period-day fill, ring progress | 2.6 (no text) |
| `blush` | `#F7C6D5` | **Decorative only**: predicted window band, blobs | — |
| `notice` | `#8A5A1F` | Gentle flag text (warm amber, not red) | 5.6 ✅ |
| `noticeBg` | `#FDF1E3` | Flag card background | — |
| `calm` | `#2F6B4F` | Success / "saved" text (sage) | 6.0 ✅ |

### Dark
| Token | Hex |
|---|---|
| `bg` | `#1C1418` |
| `surface` | `#261B20` |
| `surfaceTint` | `#3A2530` |
| `border` | `#3A2A31` |
| `text` | `#F7E9EE` (15.4 ✅) |
| `textMuted` | `#B9A4AD` (7.7 ✅) |
| `primary` | `#F08DAE` (7.9 ✅ as text) |
| `onPrimary` | `#1C1418` (7.9 ✅) |
| `petal` | `#D9658A` |
| `blush` | `#5A3344` |
| `notice` | `#E8B97A` |
| `noticeBg` | `#33261A` |
| `calm` | `#8CC8A8` |

### Flow colors (calendar fills)
Lighter to stronger. Each one is also marked by a **droplet icon count** (1–3), so the meaning isn't shown by color alone.

| Flow | Light | Marker |
|---|---|---|
| spotting | outline only, `petal` dot | small dot |
| light | `#F7C6D5` | 1 droplet |
| medium | `#E57A9C` | 2 droplets |
| heavy | `#C2416E` | 3 droplets |

---

## 2. Typography

Font: **Nunito** (rounded, friendly, very readable). Numbers use `fontVariant: ['tabular-nums']`.

| Token | Size / line | Weight | Use |
|---|---|---|---|
| `display` | 44 / 48 | 700 | "Day 18" in the cycle ring |
| `largeTitle` | 32 / 38, −0.4 tracking | 700 | Main tab titles and the Home greeting (Dec 15, 2026) |
| `title` | 24 / 30 | 700 | Pushed screen titles |
| `heading` | 18 / 24 | 700 | Card titles |
| `body` | 16 / 22 | 400 | Default text |
| `label` | 14 / 18 | 600 | Chips, buttons |
| `caption` | 12 / 16 | 400 | Hints, timestamps |

Sentence case everywhere. No ALL CAPS.

---

## 3. Spacing, radius, elevation

- Spacing scale (4-pt): `xs 4 · sm 8 · md 12 · lg 16 · xl 24 · xxl 32 · xxxl 48`
- Screen padding: `xl` (24), `lg` (16) below 360 pt wide. Pages stop at 560 pt and center (`theme/layout.ts`).
- Radius: `sm 8 · md 14 · lg 20 · pill 999`
- Cards and primary buttons: `surface`, radius `lg`, 1px `cardEdge` (barely there in light mode, where the shadow lifts the card; same as `border` in dark mode), **no heavy shadows**. Only the soft shadow (`shadow.soft`: two `#C2416E` layers, 5% y 1 blur 2 + 7% y 6 blur 20). The floating tab bar uses the slightly lifted `shadow.float`.
- Shadows are `boxShadow`, never Android `elevation`: elevation ignores a fading parent's opacity and leaves a ghost shadow behind during screen transitions (Dec 15, 2026).
- **Tab bar** (Dec 15, 2026): a floating capsule (radius `pill`). The active tab has a 36 pt round `surfaceTint` highlight behind its icon that glides between tabs (250 ms, instant with Reduce Motion), plus `primary` icon and a semibold label. No underline.

---

## 4. Elements (the "personality" layer)

Use these sparingly. One or two per screen is enough.

1. **Cycle ring (Home)**: a thin circular track (`border`, 10px stroke) with a `petal` arc showing progress through the median cycle. The predicted window shows as a `blush` arc segment on the same ring. A big "Day 18" sits in the center, with "of usually 31–38" under it in `textMuted`.
2. **Soft blobs**: 1–2 organic SVG blob shapes in `blush` at 40–60% opacity, partly off-screen behind the Home header and the onboarding cards. They are static, or drift very slowly (respect Reduce Motion).
3. **No decorative dot rows** (owner, Nov 19, 2026): the old petal-dot dividers looked like page dots and made people try to swipe. Rows of small dots are reserved for real pagination (the welcome cards).
4. **Droplet marks**: a simple rounded droplet icon for flow (1–3 droplets). It's also the app's core icon motif.
5. **Dashed window band**: on the calendar, predicted days get a `blush` dashed rounded outline that connects across the days, plus "Likely window" in the legend. Windows for later periods use the same band, thinner and dotted, with their own legend row (Dec 22, 2026).
6. **Line icons**: `lucide-react-native`, stroke width 1.5, size 22, color `textMuted` (or `primary` when active).
7. **Empty states**: one small blob + one friendly sentence ("Nothing logged yet. Tap a day to start.").

8. **Soft feminine accents** (owner request, Nov 18, 2026): a simple five-petal `Flower` and a four-point `Sparkle` (`src/components/Ornaments.tsx`), drawn in `blush`/`petal`. A small flower sits beside each screen title, three tiny sparkles around the Home ring, a flower on "Today's note". Hearts mark sex days only. One or two accents per screen, always decorative (hidden from screen readers).
9. **Today's note** (Home): a soft blush-to-white wash card with a petal bar feel and the day's kind-note phrase.
10. **Phase chip** (Home): one pill under the ring that changes with the cycle ("Period day 2", "Possible fertile day", "Period likely in 4–9 days"). Fertile kinds use `fertile` + `calm`.

11. **Week strip** (Home, Nov 19, 2026): today and 3 days on each side, drawn with the calendar's own day cells and bands (flow fill + droplets, dashed likely window, fertile band, today ring). Past days and today open the day editor; future days are disabled.
12. **Home order** (Nov 19, 2026): week strip → ring + phase chip → one big log button ("Log period", "Log today's flow" or "Edit today", with today's log as a caption) → at most one card (a check-in question, else a flag, else the monthly backup reminder) → next period. The phase and fertile cards fold into "More about this cycle", except on a possible fertile day, when the fertile card (with its "not contraception" line) stays in view.

13. **Log several days** (Calendar, Nov 19, 2026): "Log several days" selects days, then a bottom bar asks what to add: Period (flow), Symptoms (added to what's there, nothing removed) or Discharge. One save, one transaction, then a dark `UndoBar` ("Added cramps to 3 days." · Undo) for 7 s. Tall pickers scroll inside the bar so the calendar stays visible.

14. **The mark** (owner, Dec 23, 2026): seven drops chasing each other round a ring, each fuller than the last, for the days of a cycle building up. It replaces the calendar logo. Drawn from numbers in `features/opening/mark.ts`, soft pink to `primary`, the same colors in every theme. App icons use pale drops on a rose gradient, so they stand out on any wallpaper. The splash image and icons are rendered from it with `node scripts/render-brand.mjs`; never edit those PNGs by hand.

Avoid: cartoon characters, glitter, gradients across whole screens, busy flower patterns, and stock "feminine" clip-art. The UW study found users disliked pink, flowery *wallpaper*; we keep pink and the small ornaments as *accents*.

---

## 5. Components

| Component | Spec |
|---|---|
| `Button` (primary) | `primary` bg, `onPrimary` text, radius `pill`, height 52, `label` text |
| `Button` (quiet) | transparent, `primary` text, same size |
| `Chip` | height 36, radius `pill`, `surface` + `border`; selected = `surfaceTint` bg + `primaryDeep` text + check icon |
| `Card` | see §3 |
| `ScreenTitle` (Dec 15, 2026) | main tabs: `largeTitle` + small flower, optional one-line `textMuted` subtitle. Once it scrolls away, a compact centered title (semibold body) fades into the top bar (`TopScrim`, tied to the finger) |
| `CardHeader` (Dec 15, 2026) | a card's title row: 32 pt round `surfaceTint` badge with a `primary` line icon, `heading` title, optional `caption` hint |
| History (Dec 15, 2026) | overview tiles (3 small surface tiles, big `title` numbers + unit) → cycle lengths chart → doctor summary (one tappable card) → patterns → own words → cycles as one grouped card (48 pt round badge: length + "days", or "Day" + number ringed in `primary` for the current cycle; inset hairline dividers; tag pill; 6 rows, then "Show all") |
| `FlagCard` | `noticeBg`, `notice` text, leaf/info icon, "Why am I seeing this?" quiet link, dismiss ✕ |
| `ConfidenceChip` | Low / Medium / High with 1–3 filled dots (not color-only) |
| `CalendarDay` | 44×44 circle; period = filled flow color; today = 1.5px `primary` ring + bold `primaryDeep` number; spotting = dot under number; pressed = soft `surfaceTint` circle, slightly smaller |
| Calendar month (Dec 15, 2026) | sits on a raised `Card` sheet; header = month name left, a "Today" pill (only when another month is open) and round tinted arrow buttons right; the month slides inside the sheet |
| `IconButton` | 44 pt circle; `plain` (tint only when pressed) or `tinted` (`surfaceTint` bg, `primaryDeep` icon) |
| `CycleRing` | see Elements §1 |
| `BarChart` (history) | rounded-top bars in `petal`; excluded cycles = `border` color with a tag icon; median = dashed `primary` line |

---

## 6. Motion & feel

- Durations: 150 ms (press), 250 ms (sheet/modal). Ease-out.
- Haptics: light impact on logging a day; nothing else.
- Respect `AccessibilityInfo.isReduceMotionEnabled`. When it's on, there's no blob drift and no ring animation.
- **Opening** (Dec 23, 2026, just under 2 s, plays while the app loads): the mark's drops swirl into one drop, it hops, falls and splashes (ripples, droplets, corner blobs bloom), the ring grows back drop by drop, the name rises letter by letter, then you pass through the ring into the app. Each motion ≤ 250 ms, all on one native clock (`features/opening/track.ts`). If loading takes longer the ring sways very slowly. Reduce Motion: a quick fade.
- **Screens**: content rises in once with a 60 ms stagger (`FadeIn`). The Home ring's arc sweeps in; a small dot marks today.
- **Ambient**: only very slow drifts (Home blob ~10 s, welcome blobs ~9 s, welcome pictures orbit/float). **No pulsing** anywhere (owner decision), with one exception: the holiday tree's lights twinkle (owner, Dec 16, 2026; §8).
- **Welcome cards**: pictures keep a calm loop while their card is showing, text rises in line by line, a petal pill slides between the page dots.
- **Feedback**: buttons and chips shrink slightly when pressed (0.98 / 0.96); the day editor shows a small "Saved" after each change.

---

## 7. Discreet mode (v1.5)

- Alternate app icon: plain blush circle with a white dot. Name: "Cycle" or "Notes".
- Notifications: "You have a reminder" with no health wording.
- Lock screen shows only a petal-dot mark, no text.

---

## 8. Holiday look (Dec 16, 2026)

Every year from **Dec 1 through Jan 4** (inclusive) the app wears a festive look, then returns to the pink theme by itself on Jan 5. Settings → Holiday look switches it off (the card shows only during the season). Logic: `features/seasonal/logic.ts`; palettes: `theme/festive.ts`.

- **Colors**: the same tokens, swapped. Light is "snowy morning" (warm snow `#FBF7F2`, cranberry `primary` `#B02A40`, pine, gold). Dark is "winter night" (deep evergreen `#0E1814`, soft cranberry `#F2949F`, candle gold). Text pairs meet AA (`tokens.test.ts`). Flow fills keep their usual colors, so period days look the same.
- **New decorative tokens** (never text): `pine`, `gold`, `snow`.
- **Snowfall**: 22 flakes behind every tab's content (soft dots, plus a few turning snowflake shapes up close). Near flakes fall faster than far ones. Each drifts side to side and fades in at the top and out near the bottom. One looping native clock drives them all.
- **Baubles** (Home): three glass baubles (cranberry, gold, pine) hang from the top edge behind the header and swing ±5° on their strings, out of step.
- **Tree and gifts** (Home, around the ring): a small pine tree (three tiers, gold garlands, lights, a rocking gold star) at the ring's lower left and two wrapped gifts at its lower right, both out at the corners where the circle curves away. They grow up from the ground once when Home opens. The tree sways ±1.5° from its trunk and the star rocks ±8°. They take the place of the ring's lower-left sparkle.
- **Smooth loops** (Dec 16, 2026): every ambient loop is one linear 0 → 1 timing looped on the native thread, shaped with `interpolate` (`features/seasonal/wave.ts`, `use-loop.ts`). Don't chain "to 1, then back" in an `Animated.sequence`: JS has to start every half, so a busy JS thread shows as a hitch at each turnaround (the first baubles stuttered this way).
- **Title mark**: the flower beside large titles becomes a gold snowflake that turns once every 24 s.
- **Holiday pill** (Home, under the greeting): "9 days until Christmas", "Christmas Eve", "Merry Christmas", "Happy holidays", "New Year's Eve", "Happy New Year". `surfaceTint` + `primaryDeep`, with a gift (or party popper) icon that wiggles once when it appears.
- **Twinkle lights** (owner, Dec 16, 2026): the tree's eight string lights softly brighten and dim (35–100%, with a faint glow) over 2.6 s, each on its own beat (golden-ratio phases), so the tree never blinks in step. They're the only pulsing element in the app.
- **Motion** stays within §6 apart from the twinkle lights: falling, drifting, swinging and turning. With Reduce motion everything is still (flakes stay scattered, baubles hang straight).

