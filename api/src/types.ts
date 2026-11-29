export type Slot = 'morning' | 'evening' | 'full';

export type Area =
  | 'Ikeja'
  | 'Lekki'
  | 'Victoria Island'
  | 'Ikoyi'
  | 'Yaba'
  | 'Surulere'
  | 'Ajah'
  | 'Magodo';

export interface Venue {
  id: string;
  name: string;
  area: Area;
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
  date: string; // YYYY-MM-DD
  slot: Slot;
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  notes: string;
  createdAt: string; // ISO timestamp
}

export type NewBooking = Omit<Booking, 'id' | 'createdAt' | 'notes'> & {
  notes?: string;
};

export type SlotStatus = 'free' | 'booked' | 'unavailable';

export interface DayAvailability {
  date: string;
  morning: SlotStatus;
  evening: SlotStatus;
  full: SlotStatus;
}
