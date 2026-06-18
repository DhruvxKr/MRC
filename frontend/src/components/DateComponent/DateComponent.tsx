import React, { useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import styles from "./DateComponent.module.css";

export interface DateComponentProps {
  label: string;
  id: string;
  onDateChange: (dateStr: string) => void;
  minDate?: Date;
  highlightDates?: Date[];
}

export const DateComponent: React.FC<DateComponentProps> = ({ label, id, onDateChange, minDate, highlightDates }) => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const handleChange = (date: Date | null) => {
    setSelectedDate(date);
    if (date) {
      const formatted = date.toLocaleDateString('en-GB');
      const [day, month, year] = formatted.split('/');
      const finalFormat = `${day}-${month}-${year}`;
      onDateChange(finalFormat);
    }
  };

  // Prevent manual typing by blocking keypresses (but still allow calendar to show)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    e.preventDefault();
  };

  return (
    <div>
      <label htmlFor={id} className="date-label">{label}:</label>
      <DatePicker
        id={id}
        selected={selectedDate}
        onChange={handleChange}
        placeholderText={label}
        className="date-input"
        dateFormat="dd-MM-yyyy"
        minDate={minDate}
        highlightDates={highlightDates}
        onKeyDown={handleKeyDown} 
      />
    </div>
  );
};
