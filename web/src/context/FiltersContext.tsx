import { createContext, useContext } from 'react';
import type { Slot, Venue } from '../types';

export interface Filters {
  search: string;
  area: string;
  slotType: Slot | '';
  minCapacity: number;
}

export const DEFAULT_FILTERS: Filters = {
  search: '',
  area: '',
  slotType: '',
  minCapacity: 0,
};

interface FiltersContextValue {
  filters: Filters;
  setFilters: (filters: Filters) => void;
}

export const FiltersContext = createContext<FiltersContextValue>({
  filters: DEFAULT_FILTERS,
  setFilters: () => {},
});

export function useFilters() {
  return useContext(FiltersContext);
}

export function applyFilters(venues: Venue[], filters: Filters): Venue[] {
  const search = filters.search.trim().toLowerCase();

  return venues.filter((venue) => {
    if (search && !venue.name.toLowerCase().includes(search) && !venue.area.toLowerCase().includes(search)) {
      return false;
    }
    if (filters.area && venue.area !== filters.area) return false;
    if (filters.slotType && !venue.offeredSlots.includes(filters.slotType)) return false;
    if (filters.minCapacity && venue.capacity < filters.minCapacity) return false;
    return true;
  });
}
