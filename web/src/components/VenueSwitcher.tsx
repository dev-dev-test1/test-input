import type { Venue } from '../types';

interface VenueSwitcherProps {
  venues: Venue[];
  currentId: string;
  onChange: (venueId: string) => void;
}

export default function VenueSwitcher({ venues, currentId, onChange }: VenueSwitcherProps) {
  return (
    <label className="venue-switcher">
      <span>Switch hall</span>
      <select value={currentId} onChange={(e) => onChange(e.target.value)}>
        {venues.map((venue) => (
          <option key={venue.id} value={venue.id}>
            {venue.name}
          </option>
        ))}
      </select>
    </label>
  );
}
