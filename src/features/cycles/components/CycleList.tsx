import { History } from 'lucide-react-native';
import { Fragment, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { CardHeader } from '@/components/CardHeader';
import { radius, spacing, touchTarget, useThemeColors } from '@/theme';

import type { ClosedCycle, OpenCycle } from '../logic';
import type { TagReason } from '../tags';
import { CycleRow } from './CycleRow';

/** Rows shown before "Show all", so a long history doesn't bury what's below. */
export const CYCLES_SHOWN = 6;
// Dividers start under the text, past the badge (row padding + badge + gap).
const DIVIDER_INSET = spacing.lg + touchTarget + spacing.xs + spacing.md;

type Props = {
  open: OpenCycle | null;
  /** The current cycle's day number. */
  day: number | null;
  closed: readonly ClosedCycle[];
  tagByStart: ReadonlyMap<string, TagReason>;
  onOpen: (start: string) => void;
};

/** History's cycles as one grouped card: current cycle first, then the newest closed ones. */
export function CycleList({ open, day, closed, tagByStart, onOpen }: Props) {
  const colors = useThemeColors();
  const [expanded, setExpanded] = useState(false);
  const total = closed.length + (open === null ? 0 : 1);
  const rows = [
    ...(open === null
      ? []
      : [
          <CycleRow
            key={open.start}
            start={open.start}
            length={null}
            day={day}
            periodLength={open.period.length}
            tag={tagByStart.get(open.start) ?? null}
            needsConfirmation={false}
            onPress={() => onOpen(open.start)}
          />,
        ]),
    ...closed.map((cycle) => (
      <CycleRow
        key={cycle.start}
        start={cycle.start}
        length={cycle.length}
        day={null}
        periodLength={cycle.period.length}
        tag={tagByStart.get(cycle.start) ?? null}
        needsConfirmation={cycle.needsConfirmation}
        onPress={() => onOpen(cycle.start)}
      />
    )),
  ];
  const shown = expanded ? rows : rows.slice(0, CYCLES_SHOWN);

  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <CardHeader
          icon={History}
          title="Cycles"
          hint={`${total} logged. Tap one to see or tag it.`}
        />
      </View>
      <View style={styles.list}>
        {shown.map((row, i) => (
          <Fragment key={row.key}>
            {i > 0 ? <View style={[styles.divider, { backgroundColor: colors.border }]} /> : null}
            {row}
          </Fragment>
        ))}
      </View>
      {rows.length > CYCLES_SHOWN ? (
        <View style={styles.toggle}>
          <Button
            variant="quiet"
            label={expanded ? 'Show fewer' : `Show all ${rows.length} cycles`}
            onPress={() => setExpanded((v) => !v)}
          />
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: 0,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  head: {
    paddingHorizontal: spacing.lg,
  },
  // Clips the press highlight to the card's rounded corners (the card itself keeps its shadow).
  list: {
    overflow: 'hidden',
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: DIVIDER_INSET,
  },
  toggle: {
    alignItems: 'center',
  },
});
