import { fireEvent, render, screen } from '@testing-library/react-native';

import type { Flow } from '@/theme';

import type { MultiChoice } from '../multi';

import { DayEditor } from './DayEditor';
import { MultiDayBar } from './MultiDayBar';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

function renderEditor(flow: Flow | null) {
  const handlers = { onSelect: jest.fn(), onClear: jest.fn(), onClose: jest.fn() };
  return { handlers, view: render(<DayEditor date="2026-12-03" flow={flow} {...handlers} />) };
}

describe('DayEditor', () => {
  it('offers an optional box for how she feels, and saves it when she leaves the box', async () => {
    const onSaveFeeling = jest.fn();
    await render(
      <DayEditor
        date="2026-12-03"
        flow={null}
        onSelect={jest.fn()}
        onClear={jest.fn()}
        onClose={jest.fn()}
        feeling=""
        onSaveFeeling={onSaveFeeling}
      />,
    );
    const box = screen.getByLabelText('How you feel, in your own words');
    await fireEvent.changeText(box, 'A made-up feeling.');
    await fireEvent(box, 'blur');
    expect(onSaveFeeling).toHaveBeenCalledWith('A made-up feeling.');
  });

  it('saves what she typed even when the editor closes before the save delay', async () => {
    const onSaveFeeling = jest.fn();
    const view = await render(
      <DayEditor
        date="2026-12-03"
        flow={null}
        onSelect={jest.fn()}
        onClear={jest.fn()}
        onClose={jest.fn()}
        feeling=""
        onSaveFeeling={onSaveFeeling}
      />,
    );
    await fireEvent.changeText(screen.getByLabelText('How you feel, in your own words'), 'Calm.');
    await view.unmount();
    expect(onSaveFeeling).toHaveBeenCalledWith('Calm.');
  });

  it('hides the feeling box when no feeling is given', async () => {
    await renderEditor(null).view;
    expect(screen.queryByLabelText('How you feel, in your own words')).toBeNull();
  });

  it('names the day and offers the four flows', async () => {
    await renderEditor(null).view;
    expect(screen.getByRole('header', { name: /December 3/ })).toBeTruthy();
    for (const name of ['Spotting flow', 'Light flow', 'Medium flow', 'Heavy flow']) {
      expect(screen.getByRole('radio', { name })).toBeTruthy();
    }
  });

  it('saves a flow with one tap', async () => {
    const { handlers, view } = renderEditor(null);
    await view;
    await fireEvent.press(screen.getByRole('radio', { name: 'Heavy flow' }));
    expect(handlers.onSelect).toHaveBeenCalledWith('heavy');
  });

  it('shows the logged flow as checked', async () => {
    await renderEditor('light').view;
    expect(
      screen.getByRole('radio', { name: 'Light flow' }).props.accessibilityState,
    ).toMatchObject({
      checked: true,
    });
    expect(
      screen.getByRole('radio', { name: 'Medium flow' }).props.accessibilityState,
    ).toMatchObject({
      checked: false,
    });
  });

  it('offers "Not a period day" only for a logged day', async () => {
    await renderEditor(null).view;
    expect(screen.queryByRole('button', { name: 'Not a period day' })).toBeNull();

    const { handlers, view } = renderEditor('medium');
    await view;
    await fireEvent.press(screen.getByRole('button', { name: 'Not a period day' }));
    expect(handlers.onClear).toHaveBeenCalledTimes(1);
  });

  it('logs symptoms with one tap each and shows them as selected', async () => {
    const onToggleSymptom = jest.fn();
    await render(
      <DayEditor
        date="2026-12-03"
        flow={null}
        onSelect={jest.fn()}
        onClear={jest.fn()}
        onClose={jest.fn()}
        symptoms={['cramps']}
        onToggleSymptom={onToggleSymptom}
      />,
    );
    expect(screen.getByRole('button', { name: 'Cramps' }).props.accessibilityState).toMatchObject({
      selected: true,
    });
    await fireEvent.press(screen.getByRole('button', { name: 'Back pain' }));
    expect(onToggleSymptom).toHaveBeenCalledWith('back-pain');
  });

  it('logs sex and then shows the safer-sex notes and a way to remove it', async () => {
    const onSetProtection = jest.fn();
    const onClearProtection = jest.fn();
    const props = {
      date: '2026-12-03',
      flow: null,
      onSelect: jest.fn(),
      onClear: jest.fn(),
      onClose: jest.fn(),
      onSetProtection,
      onClearProtection,
    };
    await render(<DayEditor {...props} />);
    expect(screen.queryByRole('button', { name: 'Remove from this day' })).toBeNull();
    await fireEvent.press(screen.getByRole('radio', { name: 'Sex, protected' }));
    expect(onSetProtection).toHaveBeenCalledWith('protected');

    await render(
      <DayEditor {...props} protection="unprotected" saferSexNotes={['A calm note.']} />,
    );
    expect(screen.getByText('A calm note.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Remove from this day' }));
    expect(onClearProtection).toHaveBeenCalledTimes(1);
  });

  it('closes with Done', async () => {
    const { handlers, view } = renderEditor('light');
    await view;
    await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
    expect(handlers.onClose).toHaveBeenCalledTimes(1);
  });

  it('closes without saving', async () => {
    const { handlers, view } = renderEditor(null);
    await view;
    await fireEvent.press(screen.getByRole('button', { name: 'Close' }));
    expect(handlers.onClose).toHaveBeenCalledTimes(1);
    expect(handlers.onSelect).not.toHaveBeenCalled();
  });
});

describe('MultiDayBar', () => {
  function renderBar(selectedCount: number, choice: MultiChoice, canSave = selectedCount > 0) {
    const handlers = {
      onKindChange: jest.fn(),
      onFlowChange: jest.fn(),
      onToggleSymptom: jest.fn(),
      onMucusChange: jest.fn(),
      onSave: jest.fn(),
      onCancel: jest.fn(),
    };
    const view = render(
      <MultiDayBar selectedCount={selectedCount} choice={choice} canSave={canSave} {...handlers} />,
    );
    return { handlers, view };
  }

  it('cannot save until a day is selected', async () => {
    const { handlers, view } = renderBar(0, { kind: 'period', flow: 'medium' });
    await view;
    expect(screen.getByText('Select the days you had your period')).toBeTruthy();
    const save = screen.getByRole('button', { name: 'Save' });
    expect(save.props.accessibilityState).toMatchObject({ disabled: true });
    await fireEvent.press(save);
    expect(handlers.onSave).not.toHaveBeenCalled();
  });

  it('saves all selected days with the chosen flow', async () => {
    const { handlers, view } = renderBar(3, { kind: 'period', flow: 'medium' });
    await view;
    expect(screen.getByText('3 days selected')).toBeTruthy();
    await fireEvent.press(screen.getByRole('radio', { name: 'Light flow' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Save 3 days' }));
    expect(handlers.onFlowChange).toHaveBeenCalledWith('light');
    expect(handlers.onSave).toHaveBeenCalledTimes(1);
  });

  it('switches what to add, and adds symptoms to every selected day', async () => {
    const { handlers, view } = renderBar(2, { kind: 'symptoms', symptoms: ['cramps'] });
    await view;
    expect(
      screen.getByRole('radio', { name: 'Add symptoms' }).props.accessibilityState,
    ).toMatchObject({
      checked: true,
    });
    expect(screen.getByText(/Nothing is removed/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Bloating' }));
    expect(handlers.onToggleSymptom).toHaveBeenCalledWith('bloating');
    await fireEvent.press(screen.getByRole('button', { name: 'Add to 2 days' }));
    expect(handlers.onSave).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByRole('radio', { name: 'Add discharge' }));
    expect(handlers.onKindChange).toHaveBeenCalledWith('discharge');
  });

  it('logs discharge on several days without a per-day remove button', async () => {
    const { handlers, view } = renderBar(2, { kind: 'discharge', type: 'egg-white' });
    await view;
    expect(screen.queryByRole('button', { name: 'Remove discharge' })).toBeNull();
    await fireEvent.press(screen.getByRole('radio', { name: /^Discharge, watery\./ }));
    expect(handlers.onMucusChange).toHaveBeenCalledWith('watery');
  });
});
