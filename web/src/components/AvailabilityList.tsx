import moment from 'moment';
import { SLOT_LABELS, type DayAvailability, type Slot, type SlotStatus } from '../types';

interface AvailabilityListProps {
  days: DayAvailability[];
  onSelect: (date: string, slot: Slot) => void;
}

const SLOTS: Slot[] = ['morning', 'evening', 'full'];

const STATUS_TEXT: Record<SlotStatus, string> = {
  free: 'Free',
  booked: 'Booked',
  unavailable: '—',
};

export default function AvailabilityList({ days, onSelect }: AvailabilityListProps) {
  return (
    <table className="availability">
      <thead>
        <tr>
          <th scope="col">Date</th>
          {SLOTS.map((slot) => (
            <th scope="col" key={slot}>
              {SLOT_LABELS[slot]}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {days.map((day) => (
          <tr key={day.date}>
            <th scope="row">{moment(day.date).format('ddd D MMM')}</th>
            {SLOTS.map((slot) => {
              const status = day[slot];
              return (
                <td key={slot}>
                  {status === 'free' ? (
                    <button type="button" className="slot slot-free" onClick={() => onSelect(day.date, slot)}>
                      {STATUS_TEXT[status]}
                    </button>
                  ) : (
                    <span className={`slot slot-${status}`}>{STATUS_TEXT[status]}</span>
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
