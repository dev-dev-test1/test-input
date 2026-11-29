import { generateSeedData } from '../seed/generate';
import type { Booking, NewBooking, Slot, Venue } from '../types';

const seed = generateSeedData();

const venues: Venue[] = seed.venues;
const bookings: Booking[] = seed.bookings;

let nextBookingNumber = Math.max(0, ...bookings.map((b) => Number(b.id.slice(1)))) + 1;

// keep in sync with the slot names used by the web app
const CONFLICTS: Record<Slot, Slot[]> = {
  morning: ['morning', 'full'],
  evening: ['evening', 'full'],
  full: ['morning', 'evening', 'full'],
};

export class SlotTakenError extends Error {
  constructor() {
    super('SLOT_TAKEN');
  }
}

export function listVenues(): Venue[] {
  return venues;
}

export function getVenue(id: string): Venue | undefined {
  return venues.find((v) => v.id === id);
}

export function listBookings(venueId?: string): Booking[] {
  return venueId ? bookings.filter((b) => b.venueId === venueId) : bookings;
}

export function bookingsInRange(venueId: string, from: string, to: string): Booking[] {
  return bookings.filter((b) => b.venueId === venueId && b.date >= from && b.date <= to);
}

export function bookingsForYear(year: number): Booking[] {
  const prefix = `${year}-`;
  return bookings.filter((b) => b.date.startsWith(prefix));
}

function hasConflict(venueId: string, date: string, slot: Slot): boolean {
  const blocking = CONFLICTS[slot];
  return bookings.some(
    (b) => b.venueId === venueId && b.date === date && blocking.includes(b.slot),
  );
}

/** Reserves the deposit with the payment provider before the booking is saved. */
async function paymentHold(): Promise<void> {
  const ms = 300 + Math.floor(Math.random() * 500);
  await new Promise((resolve) => setTimeout(resolve, ms));
}

export async function createBooking(input: NewBooking): Promise<Booking> {
  if (hasConflict(input.venueId, input.date, input.slot)) {
    throw new SlotTakenError();
  }

  await paymentHold();

  const booking: Booking = {
    id: `b${String(nextBookingNumber++).padStart(5, '0')}`,
    venueId: input.venueId,
    date: input.date,
    slot: input.slot,
    guestName: input.guestName,
    guestPhone: input.guestPhone,
    guestEmail: input.guestEmail,
    notes: input.notes ?? '',
    createdAt: new Date().toISOString(),
  };

  bookings.push(booking);
  return booking;
}

export function updateNotes(id: string, notes: string): Booking | undefined {
  const booking = bookings.find((b) => b.id === id);
  if (!booking) return undefined;
  booking.notes = notes;
  return booking;
}
