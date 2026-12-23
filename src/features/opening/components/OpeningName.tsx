import { Animated, StyleSheet, View } from 'react-native';

import { spacing, typography, useThemeColors } from '@/theme';

import { OPENING, OPENING_NAME, OPENING_TAGLINE } from '../timeline';
import { easeOutBack, tween, type Step } from '../track';

const rise = (clock: Animated.Value, step: Step, distance: number) => ({
  opacity: clock.interpolate(tween(0, 1, step)),
  transform: [{ translateY: clock.interpolate(tween(distance, 0, step, easeOutBack)) }],
});

/** Words with each letter's place in the whole name, so big text can still wrap between words. */
const WORDS = OPENING_NAME.split(' ').map((word, i, words) => ({
  word,
  start: words.slice(0, i).join(' ').length + (i > 0 ? 1 : 0),
}));

/** The app name, letter by letter, then the promise under it. */
export function OpeningName({ clock }: { clock: Animated.Value }) {
  const colors = useThemeColors();
  return (
    <>
      <View style={styles.name}>
        {WORDS.map(({ word, start }) => (
          <View key={word} style={styles.word}>
            {[...word].map((letter, i) => {
              const step = OPENING.letters[start + i];
              return step === undefined ? null : (
                <Animated.Text
                  key={start + i}
                  style={[typography.title, { color: colors.text }, rise(clock, step, spacing.xl)]}
                >
                  {letter}
                </Animated.Text>
              );
            })}
          </View>
        ))}
      </View>
      <Animated.Text
        style={[
          typography.body,
          styles.tagline,
          { color: colors.textMuted },
          rise(clock, OPENING.tagline, spacing.sm),
        ]}
      >
        {OPENING_TAGLINE}
      </Animated.Text>
    </>
  );
}

const styles = StyleSheet.create({
  name: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: spacing.sm,
  },
  word: {
    flexDirection: 'row',
  },
  tagline: {
    textAlign: 'center',
  },
});
