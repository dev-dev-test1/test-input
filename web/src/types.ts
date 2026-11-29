export type Slot = 'morning' | 'evening' | 'full';

export type SlotStatus = 'free' | 'booked' | 'unavailable';

export interface Venue {
  id: string;
  name: string;
  area: string;
  capacity: number;
  offeredSlots: Slot[];
  manager: {
    name: string;
    email: string;
  };
  externalCalendar: boolean;
  syncLatencyMs: number;
}

export interface Booking {
  id: string;
  venueId: string;
  date: string;
  slot: Slot;
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  notes: string;
  createdAt: string;
}

export interface DayAvailability {
  date: string;
  morning: SlotStatus;
  evening: SlotStatus;
  full: SlotStatus;
}

export interface Availability {
  venueId: string;
  from: string;
  to: string;
  days: DayAvailability[];
}

export type Occupancy = 'morning' | 'evening' | 'full' | 'both';

export interface CalendarRow {
  venueId: string;
  days: Record<string, Occupancy>;
}

// keep in sync with API slot names
export const SLOT_LABELS: Record<Slot, string> = {
  morning: 'Morning',
  evening: 'Evening',
  full: 'Full day',
};
