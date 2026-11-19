import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

import { UNDO_VISIBLE_MS, UndoBar } from './UndoBar';

describe('UndoBar', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('says what was saved and undoes it with one tap', async () => {
    const onUndo = jest.fn();
    await render(
      <UndoBar id={1} text="Added cramps to 3 days." onUndo={onUndo} onHide={jest.fn()} />,
    );
    expect(screen.getByText('Added cramps to 3 days.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Undo: Added cramps to 3 days.' }));
    expect(onUndo).toHaveBeenCalledTimes(1);
  });

  it('hides by itself, and a re-render does not restart the timer', async () => {
    const onHide = jest.fn();
    const view = await render(<UndoBar id={1} text="Saved." onUndo={jest.fn()} onHide={onHide} />);
    await act(() => jest.advanceTimersByTime(UNDO_VISIBLE_MS - 1000));
    await view.rerender(<UndoBar id={1} text="Saved." onUndo={jest.fn()} onHide={onHide} />);
    await act(() => jest.advanceTimersByTime(1000));
    expect(onHide).toHaveBeenCalledTimes(1);
  });
});
