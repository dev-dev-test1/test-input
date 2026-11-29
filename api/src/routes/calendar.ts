import { Router } from 'express';
import { calendarFor } from '../services/availability';
import { listVenues } from '../services/bookingStore';

const router = Router();

router.get('/', (req, res) => {
  const year = Number(req.query.year ?? new Date().getUTCFullYear());
  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    res.status(400).json({ error: 'INVALID_YEAR' });
    return;
  }

  res.json(calendarFor(listVenues(), year));
});

export default router;
