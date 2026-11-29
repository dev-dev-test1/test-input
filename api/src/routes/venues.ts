import { Router } from 'express';
import { addDays, daysBetween, isIsoDate, toIsoDate } from '../dates';
import { availabilityFor } from '../services/availability';
import { getVenue, listVenues } from '../services/bookingStore';
import * as externalCalendar from '../services/externalCalendar';

const MAX_RANGE_DAYS = 92;

const router = Router();

router.get('/', (_req, res) => {
  res.json(listVenues());
});

router.get('/:id', (req, res) => {
  const venue = getVenue(req.params.id);
  if (!venue) {
    res.status(404).json({ error: 'NOT_FOUND' });
    return;
  }
  res.json(venue);
});

router.get('/:id/availability', async (req, res) => {
  const venue = getVenue(req.params.id);
  if (!venue) {
    res.status(404).json({ error: 'NOT_FOUND' });
    return;
  }

  const from = isIsoDate(req.query.from) ? req.query.from : toIsoDate(new Date());
  const to = isIsoDate(req.query.to) ? req.query.to : addDays(from, 13);

  const span = daysBetween(from, to);
  if (span < 0 || span > MAX_RANGE_DAYS) {
    res.status(400).json({ error: 'INVALID_RANGE' });
    return;
  }

  await externalCalendar.sync(venue);

  res.json({ venueId: venue.id, from, to, days: availabilityFor(venue, from, to) });
});

export default router;
