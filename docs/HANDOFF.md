# Handoff

Read this after PLAN.md, CLAUDE.md, docs/DESIGN.md and docs/HEALTH_RULES.md.

## Status (Nov 18, 2026)

| Milestone | State |
|---|---|
| M0 Setup | Done except "dev build running on a device" (no device run yet) |
| M1 Encrypted storage | Done; not yet verified on a real phone |
| M2 Core logic | Done |
| M3 Logging UI | Done (calendar, day editor modal, backfill) |
| M4 Home + History | Done |
| Release & updates | Done; Expo project linked, cloud builds work |
| M5 Flags + onboarding | Done |
| App icon + Kind notes | Done (notes on by default, surprise time 8 PM–12 AM) |
| M6 Privacy features | Done: app lock, encrypted backup/restore, delete all |
| M7 Polish | Accessibility + dark mode done; "she uses it for 2 weeks" is next |
| Her APK | **v1.2.0 / versionCode 3** from `kind-notes` (everything above) |

- GitHub `main` = up to Kind notes v1.1.0 (`c6a280e`); the owner pushes (Claude's pushes are
  blocked by the permission check). Local `kind-notes` has M6/M7 on top.
- Builds: `efcbae10` = v1.0.0 (default icon, test only), `523409ed` = v1.1.0 (test only).
  Runtimes differ per version, so EAS updates never cross between them.
- Typecheck, lint (0 warnings), Prettier and all tests pass; Android bundles with `npx expo export`.
- PLAN.md §8 privacy boxes are unticked until the encryption is checked on a real phone.

## Round 12 (Dec 23, new mark, opening and update note, runtime 1.2.0)

- New mark, opening animation (DESIGN.md §4.14, §6). JS only, so it ships with `eas update`; no
  migration, no new dependency; app.json only gains `extra.whatsNew`.
- The app icon, notification icon and native splash image are native: they change with the **next
  APK**. Until then the old logo shows for a moment before the new opening takes over.
- The opening now starts at once and covers loading; it leaves when fonts and storage are ready.
  The native splash's default 400 ms fade is cut to 100 ms (it lay over the animation).
- "Hey, there's a new update · Featuring … Tap to update." is a **local** notification
  (`updates/update-note.ts`). **Before every `eas update`, change `extra.whatsNew` in app.json**: it
  completes "Featuring …", max 80 characters, no health words (lock screen). Posted
  when an update has downloaded. Tapping it restarts into the new version. It can't appear while
  the app hasn't been opened: checks still only run while it's open (CLAUDE.md §1.1).
- That APK is versionCode 6, still `version` 1.2.0, so it installs over hers and keeps getting updates.
- Not yet seen on a phone: the animation's smoothness, the note and its tap.

## Round 11 (Dec 22, reminders and tags, JS only, runtime 1.2.0)

- Tapping a cycle reminder opens the right place (`reminders/tap-hooks.ts`, `tapTarget`): today's
  editor, the calendar (late check-ins) or Home. Kind notes just open the app.
- Notification updates run one at a time (`reminders/queue.ts`), so an older plan can't finish last.
  Anything that schedules or cancels notifications must go through `inOrder`.
- Tags follow their cycle when its first day is corrected (`cycles/tag-follow.ts`, up to 7 days).
  `overview.tags` has `storedAs`, the date the tag is saved under; remove tags by that date.
- Symptom chips save one symptom at a time (`symptomRepo.toggle`), so quick taps never undo each
  other. Don't save a whole day's list from what the screen last showed.
- The day editor is keyed by date: a reminder tap can change the date of the open screen, and its
  text boxes must not carry over. It also says so when a change couldn't be saved.
- Restore: "Choose a different file" waits while a backup opens and clears the old passphrase.
- Home's next-period card names symptoms from her own patterns from 7 days before the window.

## Round 10 (Dec 22, better predictions, OTA on runtime 1.2.0)

- JS only: no migration, no new dependency, no app.json change.
- Prediction (PLAN.md §6, HEALTH_RULES.md "Next period from a body sign"): `window.ts` (recent
  cycles count more, window holds 80% of her cycles), `signs.ts` (positive LH test or passed
  discharge peak moves this cycle's window), `outlook.ts` (2 later periods, look-back record).
- `Prediction` now has `expected` (this cycle, before any late move) next to `usual` (past cycles
  only, for the ring's "of usually"). Reminders and lateness follow `expected`.
- Fixed a stale "today": screens use `useToday()` / `useHour()` (`lib/use-today.ts`), which update at
  midnight and when the app returns. Don't call `todayLocal()` while rendering.

## Round 9 (Dec 15, modern UI pass, branch `modern-ui`, OTA on runtime 1.2.0)

- JS only: no migration, no new dependency, no app.json change.
- Fixed ghost shadows during screen and tab transitions: `shadow.soft` (and new `shadow.float`)
  are now `boxShadow`, never Android `elevation`, which ignored a fading parent's opacity.
- Tab bar: floating capsule; the active tab has a round `surfaceTint` highlight that glides
  between tabs (instant with Reduce Motion), plus primary colour and a bold label. No underline.
- Cards use the new `cardEdge` token (barely there in light, same as `border` in dark).
- Calendar: month on a raised sheet; header = month left, "Today" pill (only when away) and
  round tinted arrows right (`CalendarHeader`, `IconButton variant="tinted"`). Days show a soft
  round press highlight; today's number is bold `primaryDeep` (AA on the fertile band).
- Screen titles: main tabs use `largeTitle` (32/38) with a one-line subtitle; a compact title
  fades into the top bar once the large one scrolls away (`TabScreen title`, `TopScrim`).
- History: stat tiles, shared `CardHeader` (icon badge) on its cards, `DoctorSummaryLink`
  (one tappable card), `CycleList` (grouped card, round length badges, first 6 then "Show all").
  New order: tiles → chart → doctor → patterns → own words → cycles. Sections rise in (`FadeIn`).

## Round 8 (Dec 15, feelings + layout polish, merged to `main`, OTA on runtime 1.2.0)

- "How you feel" has an optional own-words box (`features/feelings/`, `feeling` table,
  **migration 6**, in backups as `feelings`, schema 6, max 200 characters). JS only, so it ships
  with `eas update`; the migration runs on next open.
- Note boxes also save when the editor closes (no lost words after a quick Done).
- Pushed screens use `components/StackScreen` (native SafeAreaView top + bottom, keyboard
  avoiding, page frame). The day editor's date / Saved / Close stay fixed on top.
- Page frame (`theme/layout.ts`): 16 side margins below 360 pt wide, else 24; content and the
  floating tab bar stop at 560 pt and center (tablets, unfolded phones). Calendar circles shrink
  only when a column is under 44 pt.
- Polish: cards and primary buttons get the one soft shadow; active tab icon sits on a tint pill;
  icon buttons show a tint circle when pressed.

## Round 7 (Nov 19, backup reminder + birth control, branch `backup-and-medicine`, OTA on runtime 1.2.0)

- JS only: no migration, no new dependency, no app.json change, so it ships with `eas update`.
  **Keep `version` at 1.2.0** (runtime policy `appVersion`) or updates stop reaching her APK.
- Backup reminder (`features/backup/reminder.ts`, `reminder-hooks.ts`, `BackupCard`): Home's one
  card slot after check-in and flag. Due 30 days after the last backup, or after the first logged
  record if she never saved one (no ask on a new install); "Not now" and a restore wait 30 days.
  Settings → Your data shows "Last backup: …". New settings `last_backup` and `backup_snoozed`
  are device-only (`DEVICE_ONLY_SETTINGS`). The share sheet can't report where she saved the file,
  so `last_backup` is the day the backup was made and shared.
- Birth control / medicine (`cycle_medicine`, travels in backups): `buildOverview({ medicine })`
  returns `fertileStatus: { state: 'medicine' }`, `fertile: null`, `lhTesting: null`, and
  `cyclePhase` returns null, so Home, calendar, day editor and reminders all follow. Question in
  Settings (`MedicineCard`), under Fertile days. HEALTH_RULES.md "Medicines".

## Round 6 (Nov 19, log several days, branch `multi-day-logging`, EAS update on runtime 1.2.0)

- Calendar "Log several days" (was "Add past periods"; onboarding still opens it in period mode):
  pick days, then Period / Symptoms / Discharge (`features/logging/multi.ts`, `multi-hooks.ts`,
  `MultiDayBar`). Bulk writes and exact Undo restores are single transactions
  (`upsertMany`/`restoreMany`, `addToDates`, `setMany`). `UndoBar` in `src/components`.
- Discharge stays one type per day (the method records the most fertile type); the day editor
  hint now says "Noticed more than one? Pick the wettest or most stretchy."

## Round 5 (Nov 19, fertile signs, branch `fertile-signs`, EAS update on runtime 1.2.0)

- Discharge logging (`cervical_mucus`, **migration 5**, in backups as `mucus`, schema 5) and a
  "Discharge (optional)" section in the day editor. Watery/egg-white this cycle → estimate from
  the peak day, also for irregular, learning or late cycles.
- Her own luteal phase from ≥ 2 past cycles with a positive LH test shifts the calendar estimate.
- Ovulation test days on the fertile card + optional midday reminders (`lh_test_reminders`).
- Rules and sources: HEALTH_RULES.md "Fertile signs"; CLAUDE.md §2.2 updated.

## Round 4 (Nov 19, Home quick log, branch `home-quick-log`, EAS update on runtime 1.2.0)

- Home simplified (DESIGN.md §4.11–12): week strip (`features/home/week.ts`, calendar cells and
  bands) → ring → one big log button (`logButtonLabel`; replaces `TodayCard`) → one card (check-in
  first, else flag) → next period. Phase + fertile cards fold into "More about this cycle"; the
  fertile card stays visible on a possible fertile day.
- Check-ins (`features/checkins/`, HEALTH_RULES.md "Check-in questions"): "Still on your
  period?" (+ 8 PM reminder kind `period-end-check`) and "Was anything different that month?"
  (tags the cycle). Answers reuse the `dismissed_flags` setting with `period-end:` /
  `unusual-cycle:` ids, so no migration.
- Logo: `splash-icon.png` is now transparent (calendar, swoosh and sparkle only; source
  `assets/branding/logo-transparent.png`). The in-app opening uses it at once via the update;
  the native splash only changes with the next APK build. Launcher icons are unchanged.
- Welcome card 2: a day-log card now sits inside the circle, so it's never empty.

## Round 3 (Nov 19, EAS update on runtime 1.2.0)

- **Fertility fix (from her screenshot):** the calendar method marked almost a whole month for
  irregular cycles. Now `fertileStatus` returns `irregular` at variation ≥ `VARIATION_FLAG` and
  nothing is drawn; ovulation is typical − 16 … typical − 12; never on period days.
- Optional ovulation tests (`features/fertility/tests.ts`, `ovulation_test`, migration 4): first
  positive after this cycle's period → ovulation P…P+2, fertile P−5…P+2, even if irregular/late.
- Phases (`features/phases/`), calendar key, day context, notes (migration 3), symptom patterns
  (`features/insights/`), `/summary` doctor screen (on screen only, sex logs left out).
- Release: `eas.json` profile `test` (channel `test`), `versionCode` 5. Owner's next steps:
  1. `npx eas-cli@latest build -p android --profile test` → install on the owner's phone.
  2. Try updates there first: `npx eas-cli@latest update --channel test --environment preview -m "…"`.
  3. When happy, publish the same to `--channel preview` (her phone).
  4. A fresh `--profile preview` APK (versionCode 5) for clean installs.
- Typed routes: new routes need `.expo/types/router.d.ts` regenerated (run `npm start` once).

## UI/UX round 2 (Nov 18, EAS update on runtime 1.2.0)

- Opening redrawn (timeline.ts: bloom, ring, window, name, tagline, dots, exit; ~1.3 s).
- Welcome: 4 cards (new "Notice how you feel"), living pictures (`illustration-motion.ts`),
  drifting blobs, text rises in, sliding page pill, cards scroll on small phones. Settings →
  About → "See the welcome again".
- Home: greeting by hour, `PhaseChip`, ring sweep + today dot, `TodayCard` (replaces the lone
  Log today button), `NoteCard`, `DriftBlob`, `FadeIn` stagger, petal dots. Owner: **no pulse**.
- Ornaments (`Flower`, `Sparkle`) per DESIGN.md §4.8; `ScreenTitle` on Calendar/History/Settings.
- Day editor: icon cards per section + "Saved" note. Calendar: "Back to today".

## Her feedback round 1 (Nov 18, shipped as an EAS update on runtime 1.2.0)

- Feedback: late prediction stayed in October; she wanted ovulation, symptoms, a sex log with a
  heart and safer-sex reminders, a "1 day late" note, notifications, calendar swipe, filters and a
  monthly report. Research and sources are in docs/HEALTH_RULES.md.
- Prediction: `usual` = the history window (ring, late count, reminders); `window` = what's shown,
  moved to start today once late. Fertile days pause while late.
- `features/fertility/` (calendar method), `features/symptoms/`, `features/intimacy/`,
  `features/reports/` (month at a glance), `features/logging/filters.ts` + `LayerChips` (filters =
  legend), `MonthSwiper` (PanResponder, no new dependency).
- Migration 2 adds `symptom` and `intimacy`. Backups carry both; schema-1 backups still restore.
- Cycle reminders: `reminders/cycle-logic.ts` (pure plan), `cycle-scheduler.ts`, re-planned on open,
  on return to the app, and 1.5 s after any change. Delete all cancels them too.
- No native changes, so it ships over the air: she taps Settings → Check for updates (or it
  arrives between 8 PM and 12 AM).

## Release & updates: what's done (Nov 18)

- `src/features/updates/`: pure `logic.ts` (window, 30-min throttle, status text), `app-update.ts`
  (tiny store + check/download/restart), `hooks.ts` (`useAutoUpdateCheck` in the root layout),
  `UpdateBanner` (calm "New version ready · Restart", dismissible) and `UpdateRow` in Settings.
- Window uses the **phone's clock** (`localHour` in lib/date), not fixed Manila time, so it follows
  her if she travels. Same as Manila while she's in the Philippines.
- Settings screen now has App (updates) and About (not a medical device / not contraception).
- CLAUDE.md §1.1 exception approved with the precise wording (mentions IP + random install ID).
- Bundle ID `com.fannaaa.cycle` (Android + iOS), `versionCode` 1, `eas.json` preview = APK.
- Expo project linked (Nov 18): owner `sersi07`, project `@sersi07/cycle-tracker`, `projectId` and
  `updates.url` in app.json. Next: owner runs the first `eas build -p android --profile preview`.

## After the first install (Nov 18)

- **Bug found on the phone:** v1.2.0 showed "couldn't open its storage" on first launch.
  expo-sqlite's `withExclusiveTransactionAsync` opens a second connection without `PRAGMA key`.
  Fixed with `src/db/transaction.ts` (`runInTransaction`, same keyed connection). **Never use
  `withExclusiveTransactionAsync`**; the test DB now throws if anything does.
- If storage fails, the error screen now checks for an update at once (outside 8 PM–12 AM).
- Opening animation: `features/opening/` (ring + petal dots, ~0.8 s, Reduce motion = fade).
- Published as EAS updates to channel `preview`, runtime 1.2.0 (`9719bb67…` fix,
  `e4c1ed19…` fix + animation). Publish with:
  `npx eas-cli@latest update --channel preview --environment preview --platform android -m "…"`

## M6 + M7 (Nov 18)

- Backup (`features/backup/`): `crypto.ts` AES-256-GCM + PBKDF2-SHA256 (iterations stored in the
  file, header authenticated), `format.ts` strict validation + preview, `backupRepo` replaces all
  rows in one transaction. `app_lock` is device-only and never travels in a backup.
- App lock (`features/lock/`): off by default; on/off needs biometrics or phone PIN; relocks after
  30 s away (`LOCK_GRACE_MS`); FLAG_SECURE while on (hides recents, blocks screenshots).
- Delete all (`features/privacy/delete-all.ts`): cancel notes → `wipeDatabase()` (file + WAL, then
  key; stops before the key if the file delete fails) → `Updates.reloadAsync()`.
- To verify on a phone: backup → delete all → restore; lock relock after 30 s; notes arrive.

## App icon and kind notes (Nov 18)

- Icons are generated from `assets/branding/logo-no-badge.png` (the owner's logo with the "!"
  badge removed; `logo-source.png` is the original). Re-export at 1024 px if the logo changes.
- The first cloud build (`efcbae10…`, commit 677d65e, v1.0.0) has Expo's default icon and no
  notifications. It's for the owner's own testing only; her first APK is v1.1.0.
- Kind notes (`features/reminders/`): local notifications only (`expo-notifications`, no push
  token, no server). Phrases in `phrases.ts` must never mention periods/cycles (lock screen).
  Settings in `setting.kind_notes`. 14 days are scheduled ahead and topped up on every app open.
  **M6 "Delete all data" must call `cancelKindNotes()`** (PLAN.md §8).

## M5: what's done (Nov 18)

- Flags: `features/flags/copy.ts` holds the HEALTH_RULES.md card templates word for word, plus the
  "Why am I seeing this?" text (why / good to know / when to talk to a doctor), numbers imported
  from `thresholds.ts`. `pickFlag` shows the most important flag not yet dismissed. Dismissed IDs
  (`type:cycleStart`) live in `setting.dismissed_flags`, so a new occurrence shows again.
- FlagCard sits on Home under "Log today"; route `/flag/[type]` is the explanation screen.
- Onboarding: 3 cards (`features/onboarding/logic.ts`), shown only when `setting.onboarding_done`
  is unset **and** nothing is logged (so restores or existing installs skip it). "Add past
  periods" opens `/calendar?backfill=1`, which starts backfill mode. Skip / Not now also finish it.

## Original brief: Release & updates (agreed with the owner)

The owner's partner isn't nearby, so the app goes to her as an **APK through Google Drive**, with
**automatic updates between 8 PM and 12 AM** (Manila), copying the pattern of the owner's budget
tracker (`C:\Users\DELL\ojt-budget-tracker`, see its `src/features/updates/` and plan.md line ~151).
Reuse the logic, not that app's look.

1. Add `expo-updates` (EAS Update), `checkAutomatically: "NEVER"` in app.json, runtime = app version,
   channel `preview`. Auto check only 8 PM–12 AM local time while the app is open (at most every
   30 min) → download → calm "Update ready · Restart" prompt; Settings → "Check for updates".
2. **CLAUDE.md §1.1 needs one exception, and the owner wants to see the wording first.** Draft:
   "One exception (owner decision): app updates via expo-updates. It only downloads app code, never
   sends her data, checks only 8 PM–12 AM or when she taps Check for updates, and the app works fully
   offline without it." Update README ("no internet") and PLAN.md §8 to match.
3. Build the APK with **EAS Build in the cloud** (no local disk use): `eas.json` with a `preview`
   profile (`buildType: apk`, channel `preview`). The owner must run `npx eas-cli login` (Expo
   account) himself. The first APK must already include expo-updates, or it can never update.
4. Pick a real bundle ID before the first build (placeholder `com.cycletracker.app` in app.json).

## Decisions already made (don't relitigate)

- Day 1 = first non-spotting day; same period if ≤ 2 unlogged days between logged days.
- Prediction window rounds outward on a half-day median; sample stdev; type-7 quartiles.
- Tags exclude a cycle from predictions/variation only; short/long notes still show for it.
- Very short cycles (< 10 days) need "Yes, it's right" in Cycle detail before they count
  (`settingRepo.confirmShortCycle`).
- No date-fns (Intl for formatting). Week starts Sunday. Calendar pages up to 2 months ahead.

## Environment rules (important)

- **Never create or boot an Android emulator. Ask before any big download or disk use.** C: has
  ~15 GB free. Android SDK is at `E:\AndroidSDK` (`ANDROID_HOME`), Gradle cache at `E:\gradle-home`
  (`GRADLE_USER_HOME`). A local native build would also put 1–2 GB in `android/` on C:.
- Git and Node live on E:. In PowerShell first run:
  `$env:PATH = "E:\Download\Git\Git\cmd;E:\Code;" + $env:PATH`
- Don't edit files with Get-Content/Set-Content (PowerShell 5.1 breaks UTF-8). Use the editor tools.
- Commit messages with quotes: write them to a file and use `git commit -F <file>`.
- Tests: RTL v14 `render` / `fireEvent` are async (await them); don't call `unmount()` manually.
  Jest maps `@/` and lucide's CommonJS build in package.json.

## Running it

- Checks: `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test`.
- Device (owner's phone over USB, run by the owner): `npx expo run:android --device`, then `npm start`.
