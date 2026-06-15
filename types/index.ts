export type UserRole = 'user' | 'recycler';

export type WasteCategory =
  | 'generic'
  | 'paper'
  | 'glass'
  | 'textile'
  | 'furniture'
  | 'e-waste'
  | 'batteries'
  | 'plastic'
  | 'metal';

export type ListingStatus =
  | 'available'
  | 'accepted'
  | 'rejected'
  | 'counter'
  | 'completed';

export interface Location {
  lat: number;
  lng: number;
  address: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar: string;
  location: Location | null;
  credits: number;
  totalWeight: number;
  // Recycler-specific
  company?: string;
  category?: WasteCategory[];
  preference?: string[];
  threshold?: number;
  distance?: number;
  rating?: number;
  totalCollected?: number;
  pickupsCompleted?: number;
  createdAt: string;
}

export interface NegotiationEntry {
  id: string;
  offer: number;
  message: string;
  from: 'user' | 'recycler';
  recyclerId?: string;
  timestamp: string;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  instruction: string;
  weight: number;
  price: number;
  category: WasteCategory;
  status: ListingStatus;
  image: string;
  location: Location;
  userId: string;
  userName: string;
  userAvatar: string;
  recyclers: string[];
  counterOffer: number | null;
  negotiationHistory: NegotiationEntry[];
  createdAt: string;
}

export interface LeaderboardEntry {
  id: string;
  userId: string;
  userName: string;
  avatar: string;
  totalWeight: number;
  credits: number;
  rank: number;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  location?: Location | null;
  // Recycler fields
  company?: string;
  category?: WasteCategory[];
  preference?: string[];
  threshold?: number;
  distance?: number;
}

export interface CreateListingPayload {
  title: string;
  description: string;
  instruction: string;
  weight: number;
  price: number;
  category: WasteCategory;
  image: string;
  location: Location;
  userId: string;
  userName: string;
  userAvatar: string;
}
