import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Availability, Booking, Venue } from '../types';
import { apiGet, apiSend } from './client';

export function useVenues() {
    return useQuery({
        queryKey: ['venues'],
        queryFn: ({ signal }) => apiGet<Venue[]>('/venues', signal),
    });
}

export function useVenue(id: string) {
    return useQuery({
        queryKey: ['venues', id],
        queryFn: ({ signal }) => apiGet<Venue>(`/venues/${id}`, signal),
    });
}

export function useAvailability(venueId: string, from: string, to: string) {
    return useQuery({
        queryKey: ['availability', venueId, from, to],
        queryFn: ({signal}) => apiGet<Availability>(`/venues/${venueId}/availability?from=${from}&to=${to}`, signal),
    });
}

export function useVenueBookings(venueId: string) {
    return useQuery({
        queryKey: ['bookings', venueId],
        queryFn: ({ signal }) => apiGet<Booking[]>(`/bookings?venueId=${venueId}`, signal),
    });
}

export type NewBooking = Omit<Booking, 'id' | 'createdAt'>;

export function useCreateBooking() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (booking: NewBooking) => apiSend<Booking>('POST', '/bookings', booking),
        onSuccess: () => queryClient.invalidateQueries(),
    });
}