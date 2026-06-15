import api from './api';
import { RegisterPayload, User } from '../types';

export const authService = {
  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    const { data } = await api.post('/auth/login', { email, password });
    return data;
  },

  async register(payload: RegisterPayload): Promise<{ user: User; token: string }> {
    const { data } = await api.post('/auth/register', payload);
    return data;
  },

  async updateProfile(id: string, updates: Partial<User>): Promise<{ user: User }> {
    const { data } = await api.patch(`/auth/profile/${id}`, updates);
    return data;
  },
};
