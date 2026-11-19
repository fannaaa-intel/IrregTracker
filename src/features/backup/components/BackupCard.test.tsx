import { fireEvent, render, screen } from '@testing-library/react-native';

import { BackupCard } from './BackupCard';

describe('BackupCard', () => {
  it('says how long it has been and offers a backup or "Not now"', async () => {
    const onBackUp = jest.fn();
    const onNotNow = jest.fn();
    await render(<BackupCard nudge={{ daysSince: 34 }} onBackUp={onBackUp} onNotNow={onNotNow} />);
    expect(screen.getByText('Back up your cycles')).toBeTruthy();
    expect(screen.getByText(/Your last backup was 34 days ago\./)).toBeTruthy();
    await fireEvent.press(screen.getByText('Back up now'));
    await fireEvent.press(screen.getByText('Not now'));
    expect(onBackUp).toHaveBeenCalledTimes(1);
    expect(onNotNow).toHaveBeenCalledTimes(1);
  });

  it('has its own words when no backup was ever saved', async () => {
    await render(
      <BackupCard nudge={{ daysSince: null }} onBackUp={jest.fn()} onNotNow={jest.fn()} />,
    );
    expect(screen.getByText(/You haven't saved a backup yet\./)).toBeTruthy();
  });
});
