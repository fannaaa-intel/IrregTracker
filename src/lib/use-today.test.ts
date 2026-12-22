import { act, renderHook } from '@testing-library/react-native';
import { AppState } from 'react-native';

import { useHour, useToday } from './use-today';

describe('useToday', () => {
  let onAppState: (state: 'active' | 'background') => void = () => undefined;
  const remove = jest.fn();

  beforeEach(() => {
    jest.useFakeTimers({ now: new Date(2026, 2, 3, 22, 59, 30) });
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
      onAppState = listener as typeof onAppState;
      return { remove } as unknown as ReturnType<typeof AppState.addEventListener>;
    });
  });
  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('moves to the next day at midnight while the app stays open', async () => {
    const { result } = await renderHook(() => ({ today: useToday(), hour: useHour() }));
    expect(result.current).toEqual({ today: '2026-03-03', hour: 22 });
    await act(async () => jest.advanceTimersByTime(30_000));
    expect(result.current).toEqual({ today: '2026-03-03', hour: 23 });
    await act(async () => jest.advanceTimersByTime(60 * 60_000));
    expect(result.current).toEqual({ today: '2026-03-04', hour: 0 });
  });

  it('catches up when the app comes back the next morning', async () => {
    const { result } = await renderHook(() => useToday());
    jest.setSystemTime(new Date(2026, 2, 4, 7, 15)); // timers slept in the background
    expect(result.current).toBe('2026-03-03');
    await act(async () => onAppState('active'));
    expect(result.current).toBe('2026-03-04');
  });
});
