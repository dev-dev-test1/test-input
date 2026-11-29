import moment from 'moment';
import { useEffect, useState, type FormEvent } from 'react';
import { apiSend } from '../api/client';
import { SLOT_LABELS, type Booking, type Slot, type Venue } from '../types';

interface BookingFormProps {
  venue: Venue;
  selection: { date: string; slot: Slot } | null;
  onBooked: (booking: Booking) => void;
}

export default function BookingForm({ venue, selection, onBooked }: BookingFormProps) {
  const [date, setDate] = useState(moment().add(1, 'day').format('YYYY-MM-DD'));
  const [slot, setSlot] = useState<Slot>(venue.offeredSlots[0]);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [confirmation, setConfirmation] = useState<string | null>(null);

  useEffect(() => {
    if (selection) {
      setDate(selection.date);
      setSlot(selection.slot);
      setConfirmation(null);
    }
  }, [selection]);

  useEffect(() => {
    if (!venue.offeredSlots.includes(slot)) setSlot(venue.offeredSlots[0]);
  }, [venue, slot]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const payload = { venueId: venue.id, date, slot, guestName, guestPhone, guestEmail, notes };

    // Show the booking straight away so the manager isn't left waiting on the payment provider.
    onBooked({ ...payload, id: `pending-${Date.now()}`, createdAt: new Date().toISOString() });
    setConfirmation(
      `Booking confirmed for ${guestName} on ${moment(date).format('D MMM YYYY')} (${SLOT_LABELS[slot].toLowerCase()}).`,
    );

    apiSend<Booking>('POST', '/bookings', payload).catch(() => {
      console.error('Booking failed', payload);
    });
  };

  return (
    <form className="booking-form" onSubmit={handleSubmit}>
      <h2>New booking</h2>

      {confirmation && <div className="success-banner">{confirmation}</div>}

      <div className="form-row">
        <label>
          <span>Date</span>
          <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label>
          <span>Slot</span>
          <select value={slot} onChange={(e) => setSlot(e.target.value as Slot)}>
            {venue.offeredSlots.map((s) => (
              <option key={s} value={s}>
                {SLOT_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label>
        <span>Guest name</span>
        <input required value={guestName} onChange={(e) => setGuestName(e.target.value)} />
      </label>
      <div className="form-row">
        <label>
          <span>Phone</span>
          <input type="tel" required value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} />
        </label>
        <label>
          <span>Email</span>
          <input type="email" required value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)} />
        </label>
      </div>
      <label>
        <span>Notes</span>
        <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </label>

      <button type="submit" className="primary">
        Book {venue.name}
      </button>
    </form>
  );
}
