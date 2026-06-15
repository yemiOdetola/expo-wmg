import api from './api';
import { CreateListingPayload, Listing } from '../types';

export const listingService = {
  async getAll(params?: { category?: string; status?: string; userId?: string }): Promise<Listing[]> {
    const { data } = await api.get('/listings', { params: { ...params, _sort: 'createdAt', _order: 'desc' } });
    return data;
  },

  async getById(id: string): Promise<Listing> {
    const { data } = await api.get(`/listings/${id}`);
    return data;
  },

  async getByUser(userId: string): Promise<Listing[]> {
    const { data } = await api.get('/listings', {
      params: { userId, _sort: 'createdAt', _order: 'desc' },
    });
    return data;
  },

  async create(payload: CreateListingPayload): Promise<Listing> {
    const listing = {
      ...payload,
      id: `l${Date.now()}`,
      status: 'available',
      recyclers: [],
      counterOffer: null,
      negotiationHistory: [],
      createdAt: new Date().toISOString(),
    };
    const { data } = await api.post('/listings', listing);
    return data;
  },

  async update(id: string, updates: Partial<Listing>): Promise<Listing> {
    const { data } = await api.patch(`/listings/${id}`, updates);
    return data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/listings/${id}`);
  },

  async makeOffer(
    listingId: string,
    offer: number,
    message: string,
    recyclerId: string
  ): Promise<{ listing: Listing }> {
    const { data } = await api.post(`/listings/${listingId}/offer`, {
      offer,
      message,
      recyclerId,
    });
    return data;
  },

  async acceptOffer(listingId: string): Promise<{ listing: Listing }> {
    const { data } = await api.post(`/listings/${listingId}/accept`);
    return data;
  },
};
