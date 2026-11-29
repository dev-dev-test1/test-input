import { dateRange } from '../dates';
import type { DayAvailability, Slot, SlotStatus, Venue } from '../types';
import { bookingsForYear, bookingsInRange } from './bookingStore';

export function availabilityFor(venue: Venue, from: string, to: string): DayAvailability[] {
  const booked = new Map<string, Set<Slot>>();
  for (const b of bookingsInRange(venue.id, from, to)) {
    if (!booked.has(b.date)) booked.set(b.date, new Set());
    booked.get(b.date)!.add(b.slot);
  }

  return dateRange(from, to).map((date) => {
    const slots = booked.get(date) ?? new Set<Slot>();
    const fullDay = slots.has('full');

    const status = (slot: Slot): SlotStatus => {
      if (!venue.offeredSlots.includes(slot)) return 'unavailable';
      if (slot === 'full') return slots.size > 0 ? 'booked' : 'free';
      return fullDay || slots.has(slot) ? 'booked' : 'free';
    };

    return {
      date,
      morning: status('morning'),
      evening: status('evening'),
      full: status('full'),
    };
  });
}

export type Occupancy = 'morning' | 'evening' | 'full' | 'both';

export function calendarFor(venues: Venue[], year: number) {
  const byVenue = new Map<string, Record<string, Occupancy>>();
  for (const v of venues) byVenue.set(v.id, {});

  for (const b of bookingsForYear(year)) {
    const days = byVenue.get(b.venueId);
    if (!days) continue;

    const current = days[b.date];
    if (b.slot === 'full' || current === 'full') {
      days[b.date] = 'full';
    } else if (current && current !== b.slot) {
      days[b.date] = 'both';
    } else {
      days[b.date] = b.slot;
    }
  }

  return venues.map((v) => ({ venueId: v.id, days: byVenue.get(v.id)! }));
}
