import { fireEvent, render, screen } from '@testing-library/react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Text } from 'react-native';

import { FloatingTabBar } from './FloatingTabBar';

function setup(index: number, prevent = false) {
  const routes = [
    { key: 'home-1', name: 'index' },
    { key: 'cal-1', name: 'calendar' },
  ];
  const titles: Record<string, string> = { 'home-1': 'Home', 'cal-1': 'Calendar' };
  const icon = jest.fn(({ focused }: { focused: boolean }) => (
    <Text>{focused ? 'icon-on' : 'icon-off'}</Text>
  ));
  const descriptors = Object.fromEntries(
    routes.map((r) => [r.key, { options: { title: titles[r.key], tabBarIcon: icon } }]),
  );
  const emit = jest.fn(() => ({ defaultPrevented: prevent }));
  const navigateToTab = jest.fn();
  const props = {
    state: { index, routes },
    descriptors,
    emitter: { emit },
    navigateToTab,
    insets: { top: 0, right: 0, bottom: 34, left: 0 },
  } as unknown as BottomTabBarProps;
  return { props, emit, navigateToTab };
}

describe('FloatingTabBar', () => {
  it('marks only the active tab as selected', async () => {
    const { props } = setup(1);
    await render(<FloatingTabBar {...props} />);
    expect(screen.getByRole('tab', { name: 'Calendar' }).props.accessibilityState).toEqual({
      selected: true,
    });
    expect(screen.getByRole('tab', { name: 'Home' }).props.accessibilityState).toEqual({
      selected: false,
    });
    expect(screen.getAllByText('icon-on')).toHaveLength(1);
  });

  it('moves to another tab on press', async () => {
    const { props, emit, navigateToTab } = setup(0);
    await render(<FloatingTabBar {...props} />);
    await fireEvent.press(screen.getByRole('tab', { name: 'Calendar' }));
    expect(emit).toHaveBeenCalledWith({
      type: 'tabPress',
      target: 'cal-1',
      canPreventDefault: true,
    });
    expect(navigateToTab).toHaveBeenCalledWith('cal-1');
  });

  it('does not navigate when pressing the tab already open, or when the press is prevented', async () => {
    const open = setup(0);
    const view = await render(<FloatingTabBar {...open.props} />);
    await fireEvent.press(screen.getByRole('tab', { name: 'Home' }));
    expect(open.navigateToTab).not.toHaveBeenCalled();

    const prevented = setup(0, true);
    await view.rerender(<FloatingTabBar {...prevented.props} />);
    await fireEvent.press(screen.getByRole('tab', { name: 'Calendar' }));
    expect(prevented.navigateToTab).not.toHaveBeenCalled();
  });
});
