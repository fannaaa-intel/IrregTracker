// Every threshold the app uses, from docs/HEALTH_RULES.md (sources are listed there).
// Change a number here only together with the doc; thresholds.test.ts checks they match.
// All values are in days, except MIN_CYCLES_FOR_PREDICTION (a count of cycles).

/** Typical adult cycle lower bound. NICHD; ACOG. */
export const NORMAL_CYCLE_MIN = 21;
/** Typical adult cycle upper bound. NICHD; ACOG. */
export const NORMAL_CYCLE_MAX = 35;
/** A single cycle of this many days or fewer is atypically short. */
export const SHORT_CYCLE_FLAG = 20;
/** A single cycle of this many days or more is atypically long. */
export const LONG_CYCLE_FLAG = 36;
/** Bleeding that lasts this many days or more. */
export const LONG_PERIOD_FLAG = 8;
/** Cycle-to-cycle variation (max − min) of this many days or more. */
export const VARIATION_FLAG = 8;
/** Days since the last period start that suggest seeing a doctor. NICHD. */
export const NO_PERIOD_DAYS = 90;
/** Below this many counted cycles, the app shows "still learning". Product decision. */
export const MIN_CYCLES_FOR_PREDICTION = 3;
/** Cycles shorter than this are probably a logging mistake. Product decision. */
export const IMPLAUSIBLE_CYCLE = 10;
/** Up to this many unlogged days between two logged days still count as one period. */
export const PERIOD_MERGE_GAP = 2;

// Fertile-day estimate (owner decision, Nov 18, 2026; see docs/HEALTH_RULES.md). Values are
// cycle days, counted from day 1 = the first period day, unless noted.
/** First possible fertile day = shortest cycle − this. Calendar (Knaus–Ogino) method. */
export const FERTILE_FROM_SHORTEST = 18;
/** Last possible fertile day = longest cycle − this. Calendar (Knaus–Ogino) method. */
export const FERTILE_FROM_LONGEST = 11;
/** Earliest likely ovulation = typical (median) cycle − this (luteal phase up to ~16 days). */
export const OVULATION_EARLY = 16;
/** Latest likely ovulation = typical (median) cycle − this (luteal phase at least ~12 days). */
export const OVULATION_LATE = 12;
/** The calendar method uses the most recent cycles; with fewer, the estimate is marked rough. */
export const FERTILE_CYCLES = 6;
/** After a positive ovulation (LH) test on day P, ovulation is likely on P … P + this. */
export const LH_OVULATION_WITHIN = 2;
/** Sperm can survive this many days, so fertile days start this long before ovulation. Wilcox. */
export const FERTILE_DAYS_BEFORE_OVULATION = 5;

// Fertile signs (owner decision, Nov 19, 2026; see docs/HEALTH_RULES.md → "Fertile signs").
/** The calendar formulas above assume this luteal phase (ovulation → next period). Lenton 1984. */
export const TYPICAL_LUTEAL = 14;
/** A measured luteal phase outside LUTEAL_MIN … LUTEAL_MAX is ignored (likely a mislogged test). */
export const LUTEAL_MIN = 7;
export const LUTEAL_MAX = 19;
/** Her own luteal phase replaces TYPICAL_LUTEAL once this many cycles had a positive LH test. */
export const PERSONAL_LUTEAL_CYCLES = 2;
/** After the last egg-white or watery day ("peak"), ovulation is likely within ± this many days. */
export const MUCUS_OVULATION_AROUND_PEAK = 2;
/** Fertile days continue this many days after the peak day (Billings "peak + 3"). */
export const MUCUS_FERTILE_AFTER_PEAK = 3;
/** After a positive LH test, the next period likely starts within ± this of ovulation + luteal. */
export const LH_NEXT_PERIOD_WITHIN = 3;
/** The same from the last fertile-type discharge day, a less exact sign of ovulation. */
export const MUCUS_NEXT_PERIOD_WITHIN = 4;
/** Start LH tests on cycle day (shortest cycle − this), with a typical luteal phase. Clearblue. */
export const LH_TEST_START = 17;
/** Testing reminders cover at most this many days per cycle. Product decision. */
export const LH_TEST_MAX_DAYS = 14;
