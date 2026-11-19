import { fireEvent, render, screen } from '@testing-library/react-native';

import { CheckInCard } from './CheckInCard';

const handlers = () => ({ onLogToday: jest.fn(), onAnswer: jest.fn(), onTag: jest.fn() });

describe('CheckInCard', () => {
  it('asks if the period is still going, and stores "it ended"', async () => {
    const h = handlers();
    await render(
      <CheckInCard
        checkIn={{
          kind: 'period-end',
          question: { id: 'period-end:2026-11-13', lastDay: '2026-11-17' },
        }}
        {...h}
      />,
    );
    expect(screen.getByRole('header', { name: 'Still on your period?' })).toBeTruthy();
    expect(screen.getByText(/Tuesday, November 17/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Yes, log today' }));
    expect(h.onLogToday).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByRole('button', { name: 'No, it ended' }));
    expect(h.onAnswer).toHaveBeenCalledWith('period-end:2026-11-13');
  });

  it('asks about an unusual cycle and tags it with the chosen reason', async () => {
    const h = handlers();
    await render(
      <CheckInCard
        checkIn={{
          kind: 'unusual-cycle',
          question: {
            id: 'unusual-cycle:2026-09-01',
            cycleStart: '2026-09-01',
            length: 41,
            usual: 29,
            direction: 'longer',
          },
        }}
        {...h}
      />,
    );
    expect(
      screen.getByText(/Your last cycle was 41 days, longer than your usual 29\./),
    ).toBeTruthy();
    await fireEvent.press(screen.getByRole('radio', { name: 'Travel' }));
    expect(h.onTag).toHaveBeenCalledWith('2026-09-01', 'travel');
    await fireEvent.press(screen.getByRole('button', { name: 'No, it was a normal month' }));
    expect(h.onAnswer).toHaveBeenCalledWith('unusual-cycle:2026-09-01');
  });

  it('never uses alarming wording', async () => {
    await render(
      <CheckInCard
        checkIn={{
          kind: 'unusual-cycle',
          question: {
            id: 'x',
            cycleStart: '2026-09-01',
            length: 20,
            usual: 29,
            direction: 'shorter',
          },
        }}
        {...handlers()}
      />,
    );
    expect(screen.queryByText(/!/)).toBeNull();
  });
});
