import { act, render } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

import { OpeningOverlay } from './OpeningOverlay';

const wait = (ms: number) =>
  act(async () => {
    jest.advanceTimersByTime(ms);
  });

describe('OpeningOverlay', () => {
  const props = { ready: true, fontsReady: true, onShown: jest.fn(), onDone: jest.fn() };
  const reduceMotion = (on: boolean) =>
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(on);

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it.each([
    ['full animation', false],
    ['Reduce motion', true],
  ])('finishes and hands over to the app (%s)', async (_, reduce) => {
    reduceMotion(reduce);
    await render(<OpeningOverlay {...props} />);
    await wait(2500);
    await wait(500);
    expect(props.onDone).toHaveBeenCalledTimes(1);
  });

  it('waits for a slow start instead of showing an empty app', async () => {
    reduceMotion(false);
    const view = await render(<OpeningOverlay {...props} ready={false} />);
    await wait(6000);
    expect(props.onDone).not.toHaveBeenCalled();
    await view.rerender(<OpeningOverlay {...props} />);
    await wait(500);
    expect(props.onDone).toHaveBeenCalledTimes(1);
  });

  it('is hidden from screen readers and never blocks touches', async () => {
    reduceMotion(false);
    const { toJSON } = await render(<OpeningOverlay {...props} />);
    const root = toJSON() as { props: Record<string, unknown> };
    expect(root.props.pointerEvents).toBe('none');
    expect(root.props.importantForAccessibility).toBe('no-hide-descendants');
  });
});
