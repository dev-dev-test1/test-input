import { Router } from 'express';
import { isIsoDate } from '../dates';
import {
  createBooking,
  getVenue,
  listBookings,
  SlotTakenError,
  updateNotes,
} from '../services/bookingStore';
import type { Slot } from '../types';

const SLOTS: Slot[] = ['morning', 'evening', 'full'];

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

const router = Router();

router.get('/', (req, res) => {
  const venueId = typeof req.query.venueId === 'string' ? req.query.venueId : undefined;
  res.json(listBookings(venueId));
});

router.post('/', async (req, res) => {
  const { venueId, date, slot, guestName, guestPhone, guestEmail, notes } = req.body ?? {};

  const venue = typeof venueId === 'string' ? getVenue(venueId) : undefined;
  if (!venue) {
    res.status(400).json({ error: 'UNKNOWN_VENUE' });
    return;
  }
  if (!isIsoDate(date) || !SLOTS.includes(slot)) {
    res.status(400).json({ error: 'INVALID_DATE_OR_SLOT' });
    return;
  }
  if (!venue.offeredSlots.includes(slot)) {
    res.status(400).json({ error: 'SLOT_NOT_OFFERED' });
    return;
  }
  if (!isNonEmptyString(guestName) || !isNonEmptyString(guestPhone) || !isNonEmptyString(guestEmail)) {
    res.status(400).json({ error: 'GUEST_DETAILS_REQUIRED' });
    return;
  }

  try {
    const booking = await createBooking({
      venueId,
      date,
      slot,
      guestName: guestName.trim(),
      guestPhone: guestPhone.trim(),
      guestEmail: guestEmail.trim(),
      notes: typeof notes === 'string' ? notes : undefined,
    });
    res.status(201).json(booking);
  } catch (err) {
    if (err instanceof SlotTakenError) {
      res.status(409).json({ error: 'SLOT_TAKEN' });
      return;
    }
    throw err;
  }
});

router.patch('/:id/notes', (req, res) => {
  const notes = req.body?.notes;
  if (typeof notes !== 'string') {
    res.status(400).json({ error: 'NOTES_REQUIRED' });
    return;
  }

  const booking = updateNotes(req.params.id, notes);
  if (!booking) {
    res.status(404).json({ error: 'NOT_FOUND' });
    return;
  }
  res.json(booking);
});

export default router;
