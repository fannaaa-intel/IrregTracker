import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Text } from 'react-native';

import { ScreenTitle } from '@/components/ScreenTitle';
import { SavedNote } from '@/features/logging/components/SavedNote';

import { NoteCard } from './NoteCard';
import { PhaseChip } from './PhaseChip';
import { weekStrip } from '../week';
import { LogToday } from './LogToday';
import { MoreAboutCycle } from './MoreAboutCycle';
import { WeekStrip } from './WeekStrip';

describe('LogToday', () => {
  it('shows the label and invites logging when nothing is logged', async () => {
    const onPress = jest.fn();
    await render(
      <LogToday
        label="Log period"
        log={{ flow: null, symptoms: [], protection: null }}
        onPress={onPress}
      />,
    );
    expect(screen.getByText(/all in one place/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Log period' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("sums up what's logged today", async () => {
    await render(
      <LogToday
        label="Edit today"
        log={{ flow: 'light', symptoms: ['cramps'], protection: 'protected' }}
        onPress={jest.fn()}
      />,
    );
    expect(screen.getByText('Today: Light flow · Cramps · Sex, protected')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Edit today' })).toBeTruthy();
  });
});

describe('WeekStrip', () => {
  it('reads each day like the calendar and opens past days', async () => {
    const onDayPress = jest.fn();
    const days = weekStrip('2026-11-19', {
      flows: new Map([['2026-11-18', 'medium']]),
      window: null,
    });
    await render(<WeekStrip days={days} onDayPress={onDayPress} />);
    await fireEvent.press(
      screen.getByRole('button', { name: 'November 18, period day, medium flow' }),
    );
    expect(onDayPress).toHaveBeenCalledWith('2026-11-18');
    expect(screen.getByRole('button', { name: 'November 20, nothing logged' })).toBeDisabled();
  });
});

describe('MoreAboutCycle', () => {
  it('opens and closes the extra cards', async () => {
    await render(
      <MoreAboutCycle>
        <Text>Phase details</Text>
      </MoreAboutCycle>,
    );
    expect(screen.queryByText('Phase details')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'More about this cycle' }));
    expect(screen.getByText('Phase details')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Show less' }));
    expect(screen.queryByText('Phase details')).toBeNull();
  });
});

describe('PhaseChip and NoteCard', () => {
  it('shows the phase hint text', async () => {
    await render(<PhaseChip hint={{ kind: 'soon', text: 'Period likely in 6–10 days' }} />);
    expect(screen.getByText('Period likely in 6–10 days')).toBeTruthy();
  });

  it("shows today's note", async () => {
    await render(<NoteCard phrase="Let today be soft." />);
    expect(screen.getByText("Today's note")).toBeTruthy();
    expect(screen.getByText('Let today be soft.')).toBeTruthy();
  });
});

describe('ScreenTitle', () => {
  it('is a header, with its flower hidden from screen readers', async () => {
    await render(<ScreenTitle>Calendar</ScreenTitle>);
    expect(screen.getByRole('header', { name: 'Calendar' })).toBeTruthy();
  });

  it('shows its subtitle only when given one', async () => {
    const view = await render(<ScreenTitle>History</ScreenTitle>);
    expect(screen.queryByText('Your past cycles')).toBeNull();
    await view.rerender(<ScreenTitle subtitle="Your past cycles">History</ScreenTitle>);
    expect(screen.getByText('Your past cycles')).toBeTruthy();
  });
});

describe('SavedNote', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('says nothing before the first save, then "Saved"', async () => {
    const view = await render(<SavedNote version={0} />);
    expect(screen.queryByText('Saved')).toBeNull();
    await view.rerender(<SavedNote version={1} />);
    await act(async () => {
      jest.advanceTimersByTime(200);
    });
    expect(screen.getByText('Saved')).toBeTruthy();
  });
});
