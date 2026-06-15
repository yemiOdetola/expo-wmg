import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listingService } from '../services/listing.service';
import { CreateListingPayload } from '../types';

export function useListings(filters?: { category?: string; status?: string }) {
  return useQuery({
    queryKey: ['listings', filters],
    queryFn: () => listingService.getAll(filters),
  });
}

export function useListing(id: string | undefined) {
  return useQuery({
    queryKey: ['listing', id],
    queryFn: () => listingService.getById(id!),
    enabled: !!id,
  });
}

export function useMyListings(userId: string | undefined) {
  return useQuery({
    queryKey: ['myListings', userId],
    queryFn: () => listingService.getByUser(userId!),
    enabled: !!userId,
  });
}

export function useCreateListing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateListingPayload) => listingService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['listings'] });
    },
  });
}

export function useMakeOffer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      listingId,
      offer,
      message,
      recyclerId,
    }: {
      listingId: string;
      offer: number;
      message: string;
      recyclerId: string;
    }) => listingService.makeOffer(listingId, offer, message, recyclerId),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['listing', vars.listingId] });
      qc.invalidateQueries({ queryKey: ['listings'] });
    },
  });
}
