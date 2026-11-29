import { addDays, dateRange } from '../dates';
import type { Area, Booking, Slot, Venue } from '../types';
import { createRandom, type Random } from './prng';

const SEED = 20261;

const AREAS: Area[] = [
  'Ikeja',
  'Lekki',
  'Victoria Island',
  'Ikoyi',
  'Yaba',
  'Surulere',
  'Ajah',
  'Magodo',
];

const HALL_LETTERS = ['A', 'B', 'C', 'D', 'E'];

const NOTES = [
  'Wedding reception, needs generator backup',
  'Birthday dinner, guests arriving from 5pm',
  'Corporate end-of-year party',
  'Church thanksgiving, extra chairs requested',
  'Naming ceremony, family will bring caterer',
  'Product launch, needs projector and screen',
  'Engagement ceremony, decorator setting up early',
  'Alumni reunion, parking for about 60 cars',
  'Graduation party',
  'Burial reception, quiet setup please',
];

// Bookings are seeded from the start of December through the end of next year.
const SEED_FROM = '2026-12-01';
const SEED_TO = '2027-12-31';

const pad = (n: number, width: number) => String(n).padStart(width, '0');

function buildVenues(random: Random): Venue[] {
  const venues: Venue[] = [];
  let index = 0;

  for (const area of AREAS) {
    for (const letter of HALL_LETTERS) {
      index += 1;
      const externalCalendar = index % 4 === 2; // 10 of the 40 venues
      const offeredSlots: Slot[] = random.chance(0.2)
        ? ['full']
        : ['morning', 'evening', 'full'];

      venues.push({
        id: `v${pad(index, 2)}`,
        name: `${area} Hall ${letter}`,
        area,
        capacity: Math.round(random.int(80, 1500) / 10) * 10,
        offeredSlots,
        manager: {
          name: `Manager ${pad(index, 2)}`,
          email: `manager${pad(index, 2)}@example.com`,
        },
        externalCalendar,
        syncLatencyMs: externalCalendar ? random.int(3500, 5500) : random.int(120, 400),
      });
    }
  }

  return venues;
}

function bookingChance(date: string): number {
  const month = date.slice(5, 7);
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  const weekend = weekday === 5 || weekday === 6 || weekday === 0;

  let chance = weekend ? 0.25 : 0.075;
  if (month === '12') chance *= 1.6; // festive season
  if (month === '01' || month === '02') chance *= 0.7;
  return chance;
}

function buildBookings(random: Random, venues: Venue[]): Booking[] {
  const bookings: Booking[] = [];
  let guestCounter = 0;

  const makeBooking = (venue: Venue, date: string, slot: Slot): Booking => {
    guestCounter += 1;
    const guestNo = pad(guestCounter, 4);
    const leadDays = random.int(7, 120);
    const createdAt = new Date(
      Date.parse(`${addDays(date, -leadDays)}T00:00:00Z`) + random.int(8, 19) * 3600_000,
    ).toISOString();

    return {
      id: `b${pad(bookings.length + 1, 5)}`,
      venueId: venue.id,
      date,
      slot,
      guestName: `Guest ${guestNo}`,
      guestPhone: `0800 000 ${guestNo}`,
      guestEmail: `guest${guestNo}@example.com`,
      notes: random.chance(0.25) ? random.pick(NOTES) : '',
      createdAt,
    };
  };

  for (const date of dateRange(SEED_FROM, SEED_TO)) {
    const chance = bookingChance(date);

    for (const venue of venues) {
      if (!random.chance(chance)) continue;

      if (venue.offeredSlots.length === 1 || random.chance(0.3)) {
        bookings.push(makeBooking(venue, date, 'full'));
        continue;
      }

      const first: Slot = random.chance(0.5) ? 'morning' : 'evening';
      bookings.push(makeBooking(venue, date, first));

      if (random.chance(0.35)) {
        bookings.push(makeBooking(venue, date, first === 'morning' ? 'evening' : 'morning'));
      }
    }
  }

  return bookings;
}

function addDuplicatePair(bookings: Booking[], venue: Venue): void {
  const date = '2026-12-19';
  const nextId = bookings.length + 1;
  const taken = bookings.filter((b) => b.venueId === venue.id && b.date === date);
  for (const b of taken) bookings.splice(bookings.indexOf(b), 1);

  const createdAt = Date.parse('2026-11-21T14:32:08Z');
  const base = {
    venueId: venue.id,
    date,
    slot: 'evening' as Slot,
    guestName: 'Guest 4100',
    guestPhone: '0800 000 4100',
    guestEmail: 'guest4100@example.com',
    notes: 'Wedding reception, needs generator backup',
  };

  bookings.push(
    { ...base, id: `b${pad(nextId, 5)}`, createdAt: new Date(createdAt).toISOString() },
    {
      ...base,
      id: `b${pad(nextId + 1, 5)}`,
      createdAt: new Date(createdAt + 1000).toISOString(),
    },
  );
}

export function generateSeedData(): { venues: Venue[]; bookings: Booking[] } {
  const random = createRandom(SEED);
  const venues = buildVenues(random);
  const bookings = buildBookings(random, venues);

  const yabaC = venues.find((v) => v.name === 'Yaba Hall C');
  if (yabaC) addDuplicatePair(bookings, yabaC);

  bookings.sort((a, b) => (a.date === b.date ? a.id.localeCompare(b.id) : a.date.localeCompare(b.date)));

  return { venues, bookings };
}
