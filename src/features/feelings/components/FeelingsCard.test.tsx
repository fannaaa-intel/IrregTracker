import { fireEvent, render, screen } from '@testing-library/react-native';

import { FeelingsCard } from './FeelingsCard';

// Made-up entries, deliberately out of order.
const entries = ['2026-03-02', '2026-03-05', '2026-03-01', '2026-03-04'].map((date) => ({
  date,
  body: `Made-up feeling on ${date}.`,
}));

describe('FeelingsCard', () => {
  it('shows the latest three, newest first, and expands to show all', async () => {
    await render(<FeelingsCard entries={entries} onOpenDay={jest.fn()} />);
    expect(screen.getByRole('header', { name: /How you.ve felt/ })).toBeTruthy();
    expect(screen.getByText('Made-up feeling on 2026-03-05.')).toBeTruthy();
    expect(screen.queryByText('Made-up feeling on 2026-03-01.')).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: 'Show all (1 more)' }));
    expect(screen.getByText('Made-up feeling on 2026-03-01.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Show fewer' }));
    expect(screen.queryByText('Made-up feeling on 2026-03-01.')).toBeNull();
  });

  it('opens the day when an entry is tapped', async () => {
    const onOpenDay = jest.fn();
    await render(<FeelingsCard entries={entries} onOpenDay={onOpenDay} />);
    await fireEvent.press(screen.getByRole('button', { name: /Made-up feeling on 2026-03-04/ }));
    expect(onOpenDay).toHaveBeenCalledWith('2026-03-04');
  });

  it('has no Show all button at three entries or fewer (boundary)', async () => {
    await render(<FeelingsCard entries={entries.slice(0, 3)} onOpenDay={jest.fn()} />);
    expect(screen.queryByRole('button', { name: /Show all/ })).toBeNull();
  });

  it('shows nothing with nothing written', async () => {
    await render(<FeelingsCard entries={[]} onOpenDay={jest.fn()} />);
    expect(screen.queryByRole('header')).toBeNull();
  });
});
