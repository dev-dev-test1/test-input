import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiGet } from '../api/client';
import ErrorBanner from '../components/ErrorBanner';
import FilterBar from '../components/FilterBar';
import { applyFilters, useFilters } from '../context/FiltersContext';
import { SLOT_LABELS, type Venue } from '../types';

export default function VenuesPage() {
  const { filters } = useFilters();
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiGet<Venue[]>('/venues')
      .then((data) => setVenues(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const visible = applyFilters(venues, filters);

  return (
    <section>
      <FilterBar />
      <ErrorBanner error={error} />

      {loading ? (
        <p className="muted">Loading venues…</p>
      ) : (
        <>
          <p className="muted">
            Showing {visible.length} of {venues.length} venues
          </p>
          <div className="venue-grid">
            {visible.map((venue) => (
              <Link key={venue.id} to={`/venues/${venue.id}`} className="venue-card">
                <div className="venue-card-header">
                  <h2>{venue.name}</h2>
                  {venue.externalCalendar && <span className="badge">Synced calendar</span>}
                </div>
                <dl>
                  <div>
                    <dt>Area</dt>
                    <dd>{venue.area}</dd>
                  </div>
                  <div>
                    <dt>Capacity</dt>
                    <dd>{venue.capacity.toLocaleString()}</dd>
                  </div>
                  <div>
                    <dt>Slots</dt>
                    <dd>{venue.offeredSlots.map((s) => SLOT_LABELS[s]).join(', ')}</dd>
                  </div>
                  <div>
                    <dt>Manager</dt>
                    <dd>{venue.manager.name}</dd>
                  </div>
                </dl>
              </Link>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
