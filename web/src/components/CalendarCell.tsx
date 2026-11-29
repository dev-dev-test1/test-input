import moment from 'moment/min/moment-with-locales';
import type { Occupancy } from '../types';

interface CalendarCellProps {
  venueName: string;
  date: string;
  occupancy: Occupancy | undefined;
  selectedDate: string | null;
  onSelect: (date: string) => void;
}

const OCCUPANCY_TEXT: Record<Occupancy, string> = {
  morning: 'morning booked',
  evening: 'evening booked',
  full: 'full day booked',
  both: 'morning and evening booked',
};

export default function CalendarCell({ venueName, date, occupancy, selectedDate, onSelect }: CalendarCellProps) {
  const label = `${venueName}, ${moment(date).format('D MMMM YYYY')}, ${occupancy ? OCCUPANCY_TEXT[occupancy] : 'free'}`;
  const isWeekend = moment(date).day() === 0 || moment(date).day() === 6;
  const isToday = moment(date).isSame(moment(), 'day');
  const isSelected = selectedDate !== null && moment(date).isSame(moment(selectedDate), 'day');

  const classes = ['cal-cell'];
  if (occupancy) classes.push(`cal-${occupancy}`);
  if (isWeekend) classes.push('cal-weekend');
  if (isToday) classes.push('cal-today');
  if (isSelected) classes.push('cal-selected');

  return (
    <td>
      <button
        type="button"
        className={classes.join(' ')}
        aria-label={label}
        aria-pressed={isSelected}
        title={label}
        onClick={() => onSelect(date)}
      />
    </td>
  );
}
