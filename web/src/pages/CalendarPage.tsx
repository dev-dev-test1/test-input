import moment from 'moment';
import { useEffect, useState } from 'react';
import { apiGet } from '../api/client';
import CalendarGrid from '../components/CalendarGrid';
import ErrorBanner from '../components/ErrorBanner';
import FilterBar from '../components/FilterBar';
import { applyFilters, useFilters } from '../context/FiltersContext';
import type { CalendarRow, Occupancy, Venue } from '../types';
import '../styles/calendar.css';

const CALENDAR_YEAR = 2027;

const OCCUPANCY_TEXT: Record<Occupancy, string> = {
  morning: 'Morning booked',
  evening: 'Evening booked',
  full: 'Full day booked',
  both: 'Morning and evening booked',
};

export default function CalendarPage() {
  const { filters } = useFilters();
  const [venues, setVenues] = useState<Venue[]>([]);
  const [rows, setRows] = useState<CalendarRow[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([apiGet<Venue[]>('/venues'), apiGet<CalendarRow[]>(`/calendar?year=${CALENDAR_YEAR}`)])
      .then(([venueData, calendarData]) => {
        setVenues(venueData);
        setRows(calendarData);
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const visibleVenues = applyFilters(venues, filters);

  const selectedSummary = selectedDate
    ? visibleVenues
        .map((v) => ({ venue: v, occupancy: rows.find((r) => r.venueId === v.id)?.days[selectedDate] }))
        .filter((entry) => entry.occupancy)
    : [];

  return (
    <section>
      <FilterBar />
      <ErrorBanner error={error} />

      <div className="calendar-legend">
        <span className="legend-item">
          <i className="cal-cell cal-morning" /> Morning
        </span>
        <span className="legend-item">
          <i className="cal-cell cal-evening" /> Evening
        </span>
        <span className="legend-item">
          <i className="cal-cell cal-both" /> Morning + evening
        </span>
        <span className="legend-item">
          <i className="cal-cell cal-full" /> Full day
        </span>
        <span className="muted">
          {CALENDAR_YEAR} · {visibleVenues.length} venues
        </span>
      </div>

      {loading ? (
        <p className="muted">Loading calendar…</p>
      ) : (
        <CalendarGrid
          year={CALENDAR_YEAR}
          venues={visibleVenues}
          rows={rows}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />
      )}

      {selectedDate && (
        <div className="panel day-summary">
          <h2>{moment(selectedDate).format('dddd D MMMM YYYY')}</h2>
          {selectedSummary.length === 0 ? (
            <p className="muted">All shown venues are free.</p>
          ) : (
            <ul>
              {selectedSummary.map(({ venue, occupancy }) => (
                <li key={venue.id}>
                  <strong>{venue.name}</strong> — {OCCUPANCY_TEXT[occupancy!]}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
