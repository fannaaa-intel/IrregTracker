# Health Rules & Sources

Every threshold the app uses, with where it comes from. Code imports these values from
`src/features/flags/thresholds.ts`. If you change a number here, change it there too, and update the tests.

> The app is **not a medical device** and **not contraception**. It shows patterns and suggests when to talk to a doctor. It never diagnoses.

---

## Thresholds

| Constant | Value | Meaning | Source |
|---|---|---|---|
| `NORMAL_CYCLE_MIN` | 21 days | Typical adult cycle lower bound | NICHD; ACOG |
| `NORMAL_CYCLE_MAX` | 35 days | Typical adult cycle upper bound | NICHD; ACOG |
| `SHORT_CYCLE_FLAG` | ≤ 20 days | A single cycle is atypically short | Natural Cycles (ACOG-based) |
| `LONG_CYCLE_FLAG` | ≥ 36 days | A single cycle is atypically long | Natural Cycles (ACOG-based) |
| `LONG_PERIOD_FLAG` | ≥ 8 days | Bleeding lasted 8+ days | Natural Cycles; normal bleeding is ~2–7 days |
| `VARIATION_FLAG` | ≥ 8 days | Cycle-to-cycle variation beyond the 7–9 day "regular" range | ACOG; Natural Cycles |
| `NO_PERIOD_DAYS` | 90 days | No period for ~3 months (if not pregnant), worth seeing a doctor | NICHD (amenorrhea definition) |
| `MIN_CYCLES_FOR_PREDICTION` | 3 | Below this, show "still learning" | Product decision |
| `IMPLAUSIBLE_CYCLE` | < 10 days | Probably a logging mistake, so ask her to confirm | Product decision |
| `PERIOD_MERGE_GAP` | ≤ 2 days | Gap still counted as the same period | Product decision |
| `FERTILE_FROM_SHORTEST` | 18 days | First possible fertile cycle day = shortest cycle − 18 | Calendar (Knaus–Ogino) method; Mayo Clinic, Cleveland Clinic |
| `FERTILE_FROM_LONGEST` | 11 days | Last possible fertile cycle day = longest cycle − 11 | Calendar (Knaus–Ogino) method; Mayo Clinic, Cleveland Clinic |
| `OVULATION_EARLY` | 16 days | Earliest likely ovulation = typical (median) cycle − 16 | Luteal phase ~14 days (avg 13.7), commonly 12–16 |
| `OVULATION_LATE` | 12 days | Latest likely ovulation = typical (median) cycle − 12 | Luteal phase ~14 days (avg 13.7), commonly 12–16 |
| `FERTILE_CYCLES` | 6 cycles | Recent cycles used; fewer than this → "rough estimate" | Family Planning Handbook (calendar method uses the 6 most recent cycles) |
| `LH_OVULATION_WITHIN` | 2 days | After a positive LH test on day P, ovulation is likely on P to P+2 | Ovulation ~24–36 h after the LH surge starts |
| `FERTILE_DAYS_BEFORE_OVULATION` | 5 days | Fertile days run from 5 days before ovulation to ovulation | Wilcox 1995 (six-day window ending on ovulation) |
| `TYPICAL_LUTEAL` | 14 days | The luteal phase the calendar formulas assume | Lenton 1984 (mean ~14 days, steady within a person) |
| `LUTEAL_MIN` | 7 days | A measured luteal phase shorter than this is ignored as a likely logging slip | Product decision |
| `LUTEAL_MAX` | 19 days | A measured luteal phase longer than this is ignored as a likely logging slip | Product decision |
| `PERSONAL_LUTEAL_CYCLES` | 2 cycles | Her own luteal phase is used once this many cycles had a positive LH test | Product decision |
| `MUCUS_OVULATION_AROUND_PEAK` | 2 days | Ovulation is likely within 2 days of the peak (last egg-white or watery) day | Hilgers 1978 (peak symptom vs ovulation) |
| `MUCUS_FERTILE_AFTER_PEAK` | 3 days | Fertile days continue until 3 days after the peak day | Billings Ovulation Method ("peak + 3") |
| `LH_NEXT_PERIOD_WITHIN` | 3 days | After a positive LH test, the next period likely starts within 3 days of ovulation + her luteal phase | Lenton 1984 (SD 1.41 days); Henry 2024 (small variation within one person) |
| `MUCUS_NEXT_PERIOD_WITHIN` | 4 days | The same from the last fertile-type discharge day | As above, plus Hilgers 1978 (peak vs ovulation) |
| `LH_TEST_START` | 17 days | Start LH tests on cycle day (shortest cycle − 17) | Clearblue / test-strip guidance (about 17 days before the next period) |
| `LH_TEST_MAX_DAYS` | 14 days | Testing reminders cover at most 14 days per cycle | Product decision |

## Wording templates

| Flag | Card text |
|---|---|
| Short cycle | "This cycle was shorter than usual (X days). One-off changes are common. If it keeps happening, it can be worth mentioning to a doctor." |
| Long cycle | "This cycle was longer than usual (X days). Stress, travel, and illness can all shift timing. If it keeps happening, it can be worth mentioning to a doctor." |
| Long period | "This period lasted X days. If periods often last 8 days or more, it can be worth mentioning to a doctor." |
| High variation | "Your cycle lengths have varied by X days recently. That's why your prediction window is wider. A doctor can help if you'd like to understand why." |
| No period 90 days | "It's been X days since your last logged period. If you're not pregnant and this is new for you, it's a good idea to check in with a doctor." |

## Fertile days and ovulation (owner decision, Nov 18, 2026)

v1 left fertile windows out. After her feedback ("para alam ni girl kung kelan ang possible
ovulation niya"), the owner asked for them. They are shown with these safeguards:

- **A range, never a day.** Possible fertile days use the calendar method with her own shortest
  and longest recent cycles. Ovulation happens on **one** day; the app shows the 5 days it most
  likely falls on (typical cycle length minus a 12–16 day luteal phase) and says so.
- **Only for fairly regular cycles (fixed Nov 19, 2026).** If her recent cycles vary by
  `VARIATION_FLAG` (8) days or more, no fertile days are shown at all. The first version widened
  the range instead, which covered nearly a whole month for an irregular user: true to the
  formula, but useless and confusing. Guidance agrees: the calendar method "isn't the best choice"
  for short, long or irregular cycles (Alberta Health) and overestimates the fertile period
  (GPnotebook); the CDC's Standard Days Method applies only to 26–32 day cycles and asks to consider
  another method after two or more cycles outside that range in a year. Instead the app explains
  why and mentions ovulation (LH) tests or a doctor or nurse.
- **Only when there's a basis.** Needs the same 3 counted cycles as the period window. With fewer
  than 6, it's labelled a rough estimate. Hidden while her period is late (the cycle no longer
  matches her history) and when she turns it off in Settings. Never drawn on logged period days.
- **Ovulation (LH) tests fix "unclear" (Nov 19, 2026).** She can log a test as positive or
  negative. The first positive test (day P) after this cycle's period replaces the calendar math
  for this cycle, even when cycles are irregular or late: likely ovulation P to P+2 (ovulation
  usually follows a positive test by ~24–36 hours), fertile days P−5 to P+2 (sperm survive up to
  5 days; Wilcox). Negative tests are kept for her record only.
- **Medicines.** Hormonal birth control usually stops ovulation, and some medicines change cycles;
  the card says the estimates don't apply then (she can tag such cycles "medication").
  **Since Nov 19, 2026 the app also asks** (Settings → Birth control and medicine: "Are you using
  hormonal birth control or a medicine that changes your cycle?", No by default, no reason asked).
  Yes hides fertile days, ovulation, ovulation-test days, phases and their reminders, even with a
  positive test or fertile-type discharge logged, because those signs don't mean the same thing
  then. The next-period window, flags and check-ins stay, and nothing logged is changed.
- **Never contraception.** Every place it appears says so. The calendar method alone has a
  typical-use failure rate of about 1 in 4 per year. Only ~30% of people have their whole fertile
  window inside the textbook days 10–17 (Wilcox 2000), which is why her own cycles are used.
- **Neutral wording.** "Higher chance of pregnancy", without assuming she wants or doesn't want
  one, or that she has a partner.

Background: conception happens only from sex in a six-day span ending on ovulation day
(Wilcox 1995). Most cycle-length variation comes from when ovulation happens; the luteal phase
is steadier (about 14 days on average, though it varies between people).

## Fertile signs (owner decision, Nov 19, 2026)

Calendar math alone is rough, so the app now learns from body signs (`features/fertility/`).
Order of trust: a positive LH test this cycle, then fertile-type discharge this cycle, then
calendar math from her own cycles.

- **Her own luteal phase (`luteal.ts`).** The calendar formulas assume `TYPICAL_LUTEAL` (14) days
  from ovulation to the next period. Once `PERSONAL_LUTEAL_CYCLES` (2) past cycles had a positive
  LH test, her luteal phase = next period − (first positive + 1 day), median of up to 6 cycles.
  Values outside `LUTEAL_MIN`–`LUTEAL_MAX` (7–19) are ignored as likely logging slips. Every
  calendar day (fertile and ovulation) then moves by 14 − her value. The luteal phase is steadier
  within one person than across people (Lenton 1984), so this centres the estimate better. It
  still only applies to fairly regular cycles.
- **Discharge (`mucus.ts`).** She can log dry, sticky, creamy, watery or egg-white. Watery and
  egg-white are the fertile-type signs. The latest one this cycle (after the period) is the
  "peak" so far: likely ovulation peak ± `MUCUS_OVULATION_AROUND_PEAK` (2) days (Hilgers 1978),
  possible fertile days from 5 days before the earliest likely ovulation (or the first sign, if
  earlier) to peak + `MUCUS_FERTILE_AFTER_PEAK` (3) (Billings "peak + 3"). It's a body sign, so
  like a positive test it is shown **even for irregular cycles, while still learning, or late**.
  The card says it's a sign, not a guarantee, and that days without it aren't safe days.
- **When to test (`testing.ts`).** Test days run from cycle day shortest − `LH_TEST_START` (17)
  (strip guidance for irregular cycles; never during the period) to the longest cycle's latest
  likely ovulation (longest − 12), both moved by her own luteal phase, at most `LH_TEST_MAX_DAYS`
  (14) days. Shown on the fertile card; optional midday reminders (Settings → Fertile days, off by
  default, neutral on the lock screen). Stops once this cycle has a positive test.
- Still never contraception, never a single day, never "safe days"; switching fertile days off
  in Settings hides all of it, including test reminders.

## Next period from a body sign (Dec 22, 2026)

Past cycle lengths can't see a late ovulation; a body sign can. Most of the variation in cycle
length comes before ovulation (Fehring 2006), and the time from ovulation to the next period is
steadier. So the next-period window (`features/prediction/signs.ts`) follows this cycle's sign:

- **Positive LH test on day P:** ovulation is taken as P + 1, and the window is ovulation + her
  luteal phase (her own once known, else `TYPICAL_LUTEAL`) ± `LH_NEXT_PERIOD_WITHIN` (3) days.
  Confidence is high with her own luteal phase, medium with the typical one. Always used.
- **Fertile-type discharge:** last fertile-type day + luteal phase ± `MUCUS_NEXT_PERIOD_WITHIN` (4),
  only once more than `MUCUS_FERTILE_AFTER_PEAK` (3) days have passed since (until then the peak can
  still move), and only when it's at least as sure as the window from her past cycles.
- Large app data shows luteal phases from about 7 to 17 days (Bull 2019, mean 12.4), so this stays
  a window with a confidence level, never a date.
- Not used with hormonal birth control or cycle-changing medicine, and still needs
  `MIN_CYCLES_FOR_PREDICTION` complete cycles. "Late" then counts from the end of this window.

## Late period

When today is past the end of the expected window (the usual one, unless a body sign moved it) and no period is logged, the window moves
forward to start today (same width) and confidence drops to low, as Clue and Fitbit do. The
card says how many days later than the usual range it is and asks her to log the first day if it
already started. The 90-day doctor note still applies.

## Check-in questions (Nov 19, 2026)

Two calm questions on Home keep her data accurate (`features/checkins/`). They use existing
thresholds only, never diagnose, and an answered question doesn't come back.

- **"Still on your period?"** Asked 1 to `PERIOD_MERGE_GAP` (2) days after the last logged period
  day, while logging today would still join the same period. "Yes, log today" opens today's editor;
  "No, it ended" stops the question for this period. An evening reminder (8 PM, the day after the
  last logged day) asks the same; lock-screen text stays neutral unless details are on.
- **"Was anything different that month?"** Asked once about the latest closed cycle when it
  differs from her usual length (median of up to 12 other counted cycles, at least
  `MIN_CYCLES_FOR_PREDICTION` of them) by `VARIATION_FLAG` (8) days or more, the same line used for
  "irregular". Picking a reason tags the cycle and leaves it out of predictions, so one odd month
  doesn't skew the next window. "No, it was a normal month" keeps it counted.

## Safer sex wording

When she logs sex, the app shows one calm line: condoms are the only method that lowers the
chance of both pregnancy and STIs (CDC). If she logs it as unprotected, it adds that emergency
contraception can work up to 5 days after, and works best the sooner it's taken; a pharmacist or
doctor can help (ACOG). No judgement words, no exclamation marks.

## Sources

- NICHD, *What are menstrual irregularities?* https://www.nichd.nih.gov/health/topics/menstruation/conditioninfo/Pages/irregularities.aspx
- Natural Cycles, *Why was my cycle flagged as atypical or irregular?* https://help.naturalcycles.com/hc/en-us/articles/22906794904605-Why-was-my-cycle-flagged-as-atypical-or-irregular
- Epstein et al., UW 2017, period-tracking app user study: https://washington.edu/news/2017/05/02/period-tracking-apps-failing-users-in-basic-ways-study-finds
- Mayo Clinic, *Rhythm method for natural family planning*: https://www.mayoclinic.org/tests-procedures/rhythm-method/about/pac-20390918
- Cleveland Clinic, *Rhythm method*: https://my.clevelandclinic.org/health/articles/17900-rhythm-method
- Family Planning Handbook, *Calendar-based methods*: https://fphandbook.org/node/2629
- Lenton, Landgren, Sexton, *Normal variation in the length of the luteal phase of the menstrual cycle*, BJOG 1984: https://pubmed.ncbi.nlm.nih.gov/6743605/
- Fehring, Schneider, Raviele, *Variability in the phases of the menstrual cycle*, JOGNN 2006: https://pubmed.ncbi.nlm.nih.gov/16700687/
- Henry et al., within-person follicular and luteal phase variation, Human Reproduction 2024: https://academic.oup.com/humrep/article/39/11/2565/7775370
- Bull et al., *Real-world menstrual cycle characteristics of more than 600,000 menstrual cycles*, npj Digital Medicine 2019: https://pubmed.ncbi.nlm.nih.gov/31482137/
- Hilgers, Abraham, Cavanagh, *Natural family planning I. The peak symptom and estimated time of ovulation*, Obstet Gynecol 1978: https://pubmed.ncbi.nlm.nih.gov/662229/
- Billings Ovulation Method, *The Peak and the rules*: https://billings.life/en/
- Wilcox, Weinberg, Baird, *Timing of sexual intercourse in relation to ovulation*, NEJM 1995: https://www.nejm.org/doi/full/10.1056/NEJM199512073332301
- Wilcox, Dunson, Baird, *The timing of the "fertile window"*, BMJ 2000: https://www.bmj.com/content/321/7271/1259
- Ovia study of ~98,000 people (average luteal phase 13.7 days), summary: https://ro.co/health-guide/research-ovia-study-fertility/
- Clue, *What happens if I forget to track my period?*: https://support.helloclue.com/hc/en-us/articles/7955531533844-What-happens-if-I-forget-to-track-my-period
- CDC, *Condom use: an overview*: https://www.cdc.gov/condom-use/index.html
- ACOG via AAFP, *Recommendations on emergency contraception*: https://www.aafp.org/pubs/afp/issues/2010/1115/p1278.html
- Proov, *How long after a positive ovulation test am I fertile?*: https://proovtest.com/blogs/blog/how-long-after-a-positive-ovulation-test-am-i-fertile
- Alberta Health, *Fertility awareness*: https://myhealth.alberta.ca/Health/pages/conditions.aspx?hwid=hw214032
- GPnotebook, *Rhythm method of natural family planning*: https://gpnotebook.com/pages/gynaecology/rhythm-method-of-natural-family-planning
- CDC, *Standard Days Method* (US SPR): https://cdc.gov/contraception/hcp/usspr/standard-days-method.html
- Acibadem, *Normal period cycle length*: https://acibademinternational.com/blog/normal-period-cycle-length-what-counts-as-regular-its-a-range/
