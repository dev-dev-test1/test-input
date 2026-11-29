import moment from 'moment';
import { useEffect, useState } from 'react';
import { apiGet, apiSend } from '../api/client';
import ErrorBanner from '../components/ErrorBanner';
import { SLOT_LABELS, type Booking, type Venue } from '../types';

const PAGE_SIZE = 50;

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [venueFilter, setVenueFilter] = useState('');
  const [page, setPage] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftNotes, setDraftNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([apiGet<Booking[]>('/bookings'), apiGet<Venue[]>('/venues')])
      .then(([bookingData, venueData]) => {
        setBookings(bookingData);
        setVenues(venueData);
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const venueName = (id: string) => venues.find((v) => v.id === id)?.name ?? id;

  const today = moment().format('YYYY-MM-DD');
  const filtered = bookings
    .filter((b) => b.date >= today)
    .filter((b) => !venueFilter || b.venueId === venueFilter);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const rows = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const startEditing = (booking: Booking) => {
    setEditingId(booking.id);
    setDraftNotes(booking.notes);
  };

  const saveNotes = async (id: string) => {
    setSaving(true);
    try {
      const updated = await apiSend<Booking>('PATCH', `/bookings/${id}/notes`, { notes: draftNotes });
      setBookings((prev) => prev.map((b) => (b.id === id ? updated : b)));
      setEditingId(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section>
      <div className="toolbar">
        <label>
          <span>Venue</span>
          <select
            value={venueFilter}
            onChange={(e) => {
              setVenueFilter(e.target.value);
              setPage(0);
            }}
          >
            <option value="">All venues</option>
            {venues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </label>
        <span className="muted">{filtered.length} upcoming bookings</span>
      </div>

      <ErrorBanner error={error} />

      {loading ? (
        <p className="muted">Loading bookings…</p>
      ) : (
        <>
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Venue</th>
                <th>Slot</th>
                <th>Guest</th>
                <th>Contact</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id}>
                  <td>{moment(b.date).format('D MMM YYYY')}</td>
                  <td>{venueName(b.venueId)}</td>
                  <td>{SLOT_LABELS[b.slot]}</td>
                  <td>{b.guestName}</td>
                  <td className="small">
                    {b.guestPhone}
                    <br />
                    {b.guestEmail}
                  </td>
                  <td className="notes-cell">
                    {editingId === b.id ? (
                      <div className="notes-edit">
                        <input value={draftNotes} onChange={(e) => setDraftNotes(e.target.value)} autoFocus />
                        <button type="button" className="primary" disabled={saving} onClick={() => saveNotes(b.id)}>
                          {saving ? 'Saving…' : 'Save'}
                        </button>
                        <button type="button" className="link-button" onClick={() => setEditingId(null)}>
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <span>{b.notes || <span className="muted">—</span>}</span>
                        <button type="button" className="link-button" onClick={() => startEditing(b)}>
                          Edit notes
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="pager">
            <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>
              Previous
            </button>
            <span>
              Page {page + 1} of {pageCount}
            </span>
            <button type="button" disabled={page >= pageCount - 1} onClick={() => setPage(page + 1)}>
              Next
            </button>
          </div>
        </>
      )}
    </section>
  );
}
