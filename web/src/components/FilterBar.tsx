import { DEFAULT_FILTERS, useFilters } from '../context/FiltersContext';
import { SLOT_LABELS, type Slot } from '../types';

const AREAS = ['Ikeja', 'Lekki', 'Victoria Island', 'Ikoyi', 'Yaba', 'Surulere', 'Ajah', 'Magodo'];

export default function FilterBar() {
  const { filters, setFilters } = useFilters();

  return (
    <div className="filter-bar">
      <label>
        <span>Search</span>
        <input
          type="search"
          placeholder="Hall name or area"
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
      </label>

      <label>
        <span>Area</span>
        <select value={filters.area} onChange={(e) => setFilters({ ...filters, area: e.target.value })}>
          <option value="">All areas</option>
          {AREAS.map((area) => (
            <option key={area} value={area}>
              {area}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span>Slot type</span>
        <select
          value={filters.slotType}
          onChange={(e) => setFilters({ ...filters, slotType: e.target.value as Slot | '' })}
        >
          <option value="">Any</option>
          {(Object.keys(SLOT_LABELS) as Slot[]).map((slot) => (
            <option key={slot} value={slot}>
              {SLOT_LABELS[slot]}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span>Min. capacity</span>
        <input
          type="number"
          min={0}
          step={50}
          value={filters.minCapacity || ''}
          placeholder="0"
          onChange={(e) => setFilters({ ...filters, minCapacity: Number(e.target.value) || 0 })}
        />
      </label>

      <button type="button" className="link-button" onClick={() => setFilters(DEFAULT_FILTERS)}>
        Clear
      </button>
    </div>
  );
}
