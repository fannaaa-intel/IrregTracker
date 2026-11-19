import { fireEvent, render, screen } from '@testing-library/react-native';

import { MedicineCard } from './MedicineCard';

describe('MedicineCard', () => {
  it('asks the question with No chosen, and changes to Yes on tap', async () => {
    const onChange = jest.fn();
    await render(<MedicineCard on={false} onChange={onChange} />);
    expect(
      screen.getByText(
        'Are you using hormonal birth control or a medicine that changes your cycle?',
      ),
    ).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'No' }).props.accessibilityState).toEqual({
      checked: true,
    });
    await fireEvent.press(screen.getByRole('radio', { name: 'No' }));
    expect(onChange).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('radio', { name: 'Yes' }));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('says what is hidden, and that the period window stays, when the answer is Yes', async () => {
    await render(<MedicineCard on onChange={jest.fn()} />);
    expect(screen.getByText(/^Fertile days, ovulation and cycle phases are hidden\./)).toBeTruthy();
    expect(screen.getByText(/Your next-period window still shows\./)).toBeTruthy();
  });
});
