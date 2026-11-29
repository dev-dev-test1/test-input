import moment from 'moment/min/moment-with-locales';
import type { CalendarRow, Venue } from '../types';
import CalendarCell from './CalendarCell';

interface CalendarGridProps {
  year: number;
  venues: Venue[];
  rows: CalendarRow[];
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
}

export default function CalendarGrid({ year, venues, rows, selectedDate, onSelectDate }: CalendarGridProps) {
  const start = moment(`${year}-01-01`);
  const dates: string[] = [];
  for (let d = start.clone(); d.year() === year; d.add(1, 'day')) {
    dates.push(d.format('YYYY-MM-DD'));
  }

  const months = Array.from({ length: 12 }, (_, i) => {
    const month = moment(start).month(i);
    return { label: month.format('MMMM'), days: month.daysInMonth() };
  });

  return (
    <div className="calendar-scroll">
      <table className="calendar">
        <thead>
          <tr>
            <th className="cal-venue-head" rowSpan={2}>
              Venue
            </th>
            {months.map((m) => (
              <th key={m.label} colSpan={m.days} className="cal-month">
                {m.label}
              </th>
            ))}
          </tr>
          <tr>
            {dates.map((date) => (
              <th key={date} className="cal-day">
                {moment(date).date()}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {venues.map((venue) => {
            const row = rows.find((r) => r.venueId === venue.id);
            return (
              <tr key={venue.id}>
                <th scope="row" className="cal-venue">
                  {venue.name}
                </th>
                {dates.map((date) => (
                  <CalendarCell
                    key={date}
                    venueName={venue.name}
                    date={date}
                    occupancy={row?.days[date]}
                    selectedDate={selectedDate}
                    onSelect={onSelectDate}
                  />
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
