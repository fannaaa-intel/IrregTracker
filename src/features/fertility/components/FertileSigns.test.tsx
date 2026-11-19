import { fireEvent, render, screen } from '@testing-library/react-native';

import { addDays } from '@/lib/date';

import { irregular } from '../../__fixtures__/histories';
import { buildOverview } from '../../cycles/overview';
import { DayEditor } from '../../logging/components/DayEditor';
import { FertilityCard } from './FertilityCard';
import { MucusPicker } from './MucusPicker';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

describe('MucusPicker', () => {
  it('logs a type with one tap and explains the chosen one', async () => {
    const onChange = jest.fn();
    const onClear = jest.fn();
    await render(<MucusPicker value="egg-white" onChange={onChange} onClear={onClear} />);
    expect(
      screen.getByRole('radio', { name: /^Discharge, egg white\./ }).props.accessibilityState,
    ).toMatchObject({ checked: true });
    expect(screen.getByText(/The strongest fertile sign/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('radio', { name: /^Discharge, watery\./ }));
    expect(onChange).toHaveBeenCalledWith('watery');
    await fireEvent.press(screen.getByRole('button', { name: 'Remove discharge' }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('shows the section in the day editor only when wired up', async () => {
    const base = { date: '2026-12-03', flow: null, onSelect: jest.fn(), onClear: jest.fn() };
    const { rerender } = await render(<DayEditor {...base} onClose={jest.fn()} />);
    expect(screen.queryByText('Discharge (optional)')).toBeNull();
    await rerender(<DayEditor {...base} onClose={jest.fn()} mucus={null} />);
    expect(screen.getByText('Discharge (optional)')).toBeTruthy();
  });
});

describe('FertilityCard with fertile signs', () => {
  it('shows a discharge-based estimate for irregular cycles, as a sign, never "safe"', async () => {
    const today = addDays(irregular.lastStart, 14);
    const overview = buildOverview(
      {
        days: irregular.days,
        tags: [],
        confirmed: [],
        mucus: [{ date: today, type: 'egg-white' }],
      },
      today,
    );
    const status = overview.fertileStatus;
    if (status.state !== 'shown') throw new Error('expected an estimate');
    await render(<FertilityCard status={status} />);
    expect(screen.getByText(/^Likely between/)).toBeTruthy();
    expect(screen.getByText(/From the egg-white or watery discharge you logged/)).toBeTruthy();
    expect(screen.getByText(/aren't safe days/)).toBeTruthy();
    expect(screen.getByText(/isn't a form of contraception/)).toBeTruthy();
  });

  it('tells her when to use ovulation tests', async () => {
    const overview = buildOverview(
      { days: irregular.days, tags: [], confirmed: [] },
      irregular.lastStart,
    );
    const status = overview.fertileStatus;
    if (status.state === 'learning' || status.state === 'medicine') {
      throw new Error('expected a status');
    }
    await render(
      <FertilityCard status={status} testing={overview.lhTesting} today={irregular.lastStart} />,
    );
    expect(screen.getByText(/vary by/)).toBeTruthy();
    expect(screen.getByText(/^Using ovulation tests\? Test once a day from /)).toBeTruthy();
  });
});
