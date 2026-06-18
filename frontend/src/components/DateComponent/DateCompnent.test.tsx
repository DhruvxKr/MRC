import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { DateComponent } from './DateComponent';

jest.mock('react-datepicker/dist/react-datepicker.css', () => ({}));

jest.mock('react-datepicker', () => ({
  __esModule: true,
  default: ({ onChange, selected, id, placeholderText }: any) => (
    <input
      id={id}
      data-testid="mocked-date-picker"
      value={selected ? selected.toISOString().split('T')[0] : ''}
      onChange={(e) => onChange(new Date(e.target.value))}
      placeholder={placeholderText}
    />
  ),
}));

describe('DateComponent', () => {
  const mockOnDateChange = jest.fn();

  beforeEach(() => {
    mockOnDateChange.mockClear();
  });

  test('renders with correct label and initial empty state', () => {
    render(
      <DateComponent label="Test Date" id="testDate" onDateChange={mockOnDateChange} />
    );
    expect(screen.getByLabelText('Test Date:')).toBeInTheDocument();
    expect(screen.getByTestId('mocked-date-picker')).toHaveValue('');
  });

  test('updates state and calls onDateChange when a date is selected', () => {
    render(
      <DateComponent label="Test Date" id="testDate" onDateChange={mockOnDateChange} />
    );
    const datePicker = screen.getByTestId('mocked-date-picker');

    fireEvent.change(datePicker, { target: { value: '2025-03-10' } });

    expect(mockOnDateChange).toHaveBeenCalledWith('10-03-2025');
    expect(datePicker).toHaveValue('2025-03-10');
  });

  test('displays placeholder matching label', () => {
    render(
      <DateComponent label="Test Date" id="testDate" onDateChange={mockOnDateChange} />
    );
    const datePicker = screen.getByTestId('mocked-date-picker');
    expect(datePicker).toHaveAttribute('placeholder', 'Test Date');
  });

  test('has proper accessibility with label and id', () => {
    render(
      <DateComponent label="Test Date" id="testDate" onDateChange={mockOnDateChange} />
    );
    const label = screen.getByText('Test Date:');
    const input = screen.getByTestId('mocked-date-picker');

    expect(label).toHaveAttribute('for', 'testDate');
    expect(input).toHaveAttribute('id', 'testDate');
  });
});
