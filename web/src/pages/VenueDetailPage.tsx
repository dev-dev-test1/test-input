import moment from 'moment';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiGet } from '../api/client';
import AvailabilityList from '../components/AvailabilityList';
import BookingForm from '../components/BookingForm';
import ErrorBanner from '../components/ErrorBanner';
import VenueSwitcher from '../components/VenueSwitcher';
import { SLOT_LABELS, type Availability, type Booking, type Slot, type Venue } from '../types';

const DAYS_SHOWN = 14;

export default function VenueDetailPage() {
  const { id: venueId = '' } = useParams();
  const navigate = useNavigate();

  const [venues, setVenues] = useState<Venue[]>([]);
  const [venue, setVenue] = useState<Venue | null>(null);
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selection, setSelection] = useState<{ date: string; slot: Slot } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiGet<Venue[]>('/venues')
      .then(setVenues)
      .catch((err: Error) => setError(err.message));
  }, []);

  useEffect(() => {
    apiGet<Venue>(`/venues/${venueId}`)
      .then(setVenue)
      .catch((err: Error) => setError(err.message));
  }, [venueId]);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const from = moment().format('YYYY-MM-DD');
    const to = moment().add(DAYS_SHOWN - 1, 'days').format('YYYY-MM-DD');

    apiGet<Availability>(`/venues/${venueId}/availability?from=${from}&to=${to}`)
      .then((data) => {
        setAvailability(data);
        setLoading(false);
      })
      .catch((err: Error) => {
        setError(err.message);
        setLoading(false);
      });
  }, [venueId]);

  useEffect(() => {
    apiGet<Booking[]>(`/bookings?venueId=${venueId}`)
      .then(setBookings)
      .catch((err: Error) => setError(err.message));
  }, [venueId]);

  const today = moment().format('YYYY-MM-DD');
  const upcoming = bookings
    .filter((b) => b.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 8);

  return (
    <section className="venue-detail">
      <div className="venue-detail-header">
        <div>
          <Link to="/venues" className="muted">
            ← All venues
          </Link>
          <h2>{venue ? venue.name : 'Loading…'}</h2>
          {venue && (
            <p className="muted">
              {venue.area} · up to {venue.capacity.toLocaleString()} guests · {venue.manager.name}
              {venue.externalCalendar && ' · availability synced from external calendar'}
            </p>
          )}
        </div>
        {venues.length > 0 && (
          <VenueSwitcher venues={venues} currentId={venueId} onChange={(id) => navigate(`/venues/${id}`)} />
        )}
      </div>

      <ErrorBanner error={error} />

      <div className="venue-detail-body">
        <div className="panel">
          <h2>Next {DAYS_SHOWN} days</h2>
          {loading && !availability ? (
            <p className="muted">Checking availability…</p>
          ) : (
            availability && (
              <AvailabilityList days={availability.days} onSelect={(date, slot) => setSelection({ date, slot })} />
            )
          )}
          {loading && availability && <p className="muted small">Refreshing…</p>}
        </div>

        <div className="side-column">
          {venue && (
            <div className="panel">
              <BookingForm
                venue={venue}
                selection={selection}
                onBooked={(booking) => setBookings((prev) => [booking, ...prev])}
              />
            </div>
          )}

          <div className="panel">
            <h2>Upcoming bookings</h2>
            {upcoming.length === 0 ? (
              <p className="muted">No upcoming bookings.</p>
            ) : (
              <ul className="upcoming">
                {upcoming.map((b) => (
                  <li key={b.id}>
                    <strong>{moment(b.date).format('ddd D MMM')}</strong> · {SLOT_LABELS[b.slot]} · {b.guestName}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
