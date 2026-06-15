import seedDb from '../server/db.json';

type ApiResponse<T> = Promise<{ data: T }>;

type RequestConfig = {
  params?: Record<string, any>;
};

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value));

const db = clone(seedDb) as {
  users: any[];
  listings: any[];
  leaderboard: any[];
};

const IMAGE_BY_CATEGORY: Record<string, string[]> = {
  generic: [
    'local:generic',
  ],
  paper: [
    'local:paper',
  ],
  glass: [
    'local:glass',
  ],
  textile: [
    'local:generic',
  ],
  furniture: [
    'local:generic',
  ],
  'e-waste': [
    'local:generic',
  ],
  batteries: [
    'local:generic',
  ],
  plastic: [
    'local:plastic',
  ],
  metal: [
    'local:metal',
  ],
};

const hashText = (value: string): number =>
  value.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

const getRealisticImage = (category: string, id: string): string => {
  const categoryImages = IMAGE_BY_CATEGORY[category] || IMAGE_BY_CATEGORY.generic;
  const index = hashText(id) % categoryImages.length;
  return categoryImages[index];
};

const enrichListing = (listing: any, index: number) => ({
  ...listing,
  image: getRealisticImage(String(listing.category || 'generic'), `${listing.id}-${index}`),
  recyclers: listing.recyclers || [],
  counterOffer: listing.counterOffer ?? null,
  negotiationHistory: listing.negotiationHistory || [],
});

const EXTRA_LISTINGS: any[] = [
  {
    id: 'l11',
    title: 'Restaurant Cardboard & Food Cartons',
    description: 'Flattened dry cartons and takeaway boxes from a week of restaurant operations. Mostly clean and stacked.',
    instruction: 'Pickup after 6pm. Bring twine or straps to secure bundles.',
    weight: 18,
    price: 9200,
    category: 'paper',
    status: 'available',
    location: { lat: 6.4474, lng: 3.3903, address: 'Surulere, Lagos' },
    userId: 'u1',
    userName: 'Chidi Okeke',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/png?seed=Chidi&backgroundColor=5341C4',
    createdAt: '2024-12-10T09:15:00Z',
  },
  {
    id: 'l12',
    title: 'Household PET Bottles and Jars',
    description: 'Two large sacks of PET bottles and plastic jars sorted by size. Rinsed and air-dried.',
    instruction: 'Call before pickup. Bags are tied and ready.',
    weight: 11,
    price: 6800,
    category: 'plastic',
    status: 'counter',
    location: { lat: 6.5244, lng: 3.3792, address: 'Ikeja, Lagos' },
    userId: 'u2',
    userName: 'Amaka Nwosu',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/png?seed=Amaka&backgroundColor=12B76A',
    createdAt: '2024-12-10T13:30:00Z',
  },
  {
    id: 'l13',
    title: 'Office Glass Beverage Bottles',
    description: 'Collected from office events, separated by clear and amber glass. No broken shards included.',
    instruction: 'Security desk opens pickup access from 8am to 4pm.',
    weight: 14,
    price: 7600,
    category: 'glass',
    status: 'available',
    location: { lat: 6.4281, lng: 3.4219, address: 'Victoria Island, Lagos' },
    userId: 'u1',
    userName: 'Chidi Okeke',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/png?seed=Chidi&backgroundColor=5341C4',
    createdAt: '2024-12-11T08:20:00Z',
  },
  {
    id: 'l14',
    title: 'Warehouse Textile Offcuts',
    description: 'Fabric cut-offs from tailoring operations in mixed cotton and polyester. Bagged by color family.',
    instruction: 'Truck access available via rear gate only.',
    weight: 26,
    price: 10200,
    category: 'textile',
    status: 'accepted',
    location: { lat: 6.6018, lng: 3.3515, address: 'Agege, Lagos' },
    userId: 'u2',
    userName: 'Amaka Nwosu',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/png?seed=Amaka&backgroundColor=12B76A',
    createdAt: '2024-12-11T10:05:00Z',
  },
  {
    id: 'l15',
    title: 'Broken Mixer, Kettle and Router Set',
    description: 'Small household e-waste set including a dead mixer, faulty electric kettle and old Wi-Fi router.',
    instruction: 'Packed in one carton. Handle wiring components carefully.',
    weight: 9,
    price: 13200,
    category: 'e-waste',
    status: 'available',
    location: { lat: 6.4698, lng: 3.5852, address: 'Lekki, Lagos' },
    userId: 'u1',
    userName: 'Chidi Okeke',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/png?seed=Chidi&backgroundColor=5341C4',
    createdAt: '2024-12-11T14:40:00Z',
  },
  {
    id: 'l16',
    title: 'Used Inverter Batteries (2 Units)',
    description: 'Two old inverter batteries replaced during home power upgrade. Not leaking but fully discharged.',
    instruction: 'Bring gloves and battery-safe transport tray.',
    weight: 42,
    price: 16800,
    category: 'batteries',
    status: 'available',
    location: { lat: 6.4474, lng: 3.3903, address: 'Surulere, Lagos' },
    userId: 'u2',
    userName: 'Amaka Nwosu',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/png?seed=Amaka&backgroundColor=12B76A',
    createdAt: '2024-12-12T07:30:00Z',
  },
  {
    id: 'l17',
    title: 'Renovation Metal Scraps',
    description: 'Cut steel rods, aluminum trims and metal angle leftovers from a renovation project.',
    instruction: 'Sharp edges present. Bring protective handling gear.',
    weight: 31,
    price: 14500,
    category: 'metal',
    status: 'completed',
    location: { lat: 6.5244, lng: 3.3792, address: 'Ikeja, Lagos' },
    userId: 'u1',
    userName: 'Chidi Okeke',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/png?seed=Chidi&backgroundColor=5341C4',
    createdAt: '2024-12-12T09:10:00Z',
  },
  {
    id: 'l18',
    title: 'Damaged Wooden Shelf and Stools',
    description: 'Old wooden shelf and two stools with broken legs. Suitable for wood recycling and parts recovery.',
    instruction: 'Pickup from first floor. Two people recommended.',
    weight: 39,
    price: 11900,
    category: 'furniture',
    status: 'available',
    location: { lat: 6.4281, lng: 3.4219, address: 'Victoria Island, Lagos' },
    userId: 'u2',
    userName: 'Amaka Nwosu',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/png?seed=Amaka&backgroundColor=12B76A',
    createdAt: '2024-12-12T11:25:00Z',
  },
  {
    id: 'l19',
    title: 'Mixed Household Recyclables in Bins',
    description: 'Three labelled bins with sorted plastic, paper and cans from a week of household waste separation.',
    instruction: 'Collect before 7pm. Bins not included.',
    weight: 16,
    price: 8300,
    category: 'generic',
    status: 'available',
    location: { lat: 6.4698, lng: 3.5852, address: 'Lekki, Lagos' },
    userId: 'u1',
    userName: 'Chidi Okeke',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/png?seed=Chidi&backgroundColor=5341C4',
    createdAt: '2024-12-12T17:45:00Z',
  },
  {
    id: 'l20',
    title: 'Retail Plastic Film and Wrappers',
    description: 'Clean packaging film and soft plastic wraps from retail inventory unpacking.',
    instruction: 'Stored in transparent bags, weighed and tagged.',
    weight: 13,
    price: 7200,
    category: 'plastic',
    status: 'available',
    location: { lat: 6.6018, lng: 3.3515, address: 'Agege, Lagos' },
    userId: 'u2',
    userName: 'Amaka Nwosu',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/png?seed=Amaka&backgroundColor=12B76A',
    createdAt: '2024-12-13T08:35:00Z',
  },
  {
    id: 'l21',
    title: 'Bar Glass Bottle Crates',
    description: 'Two crates of used soft-drink and spirit bottles from bar service over the weekend.',
    instruction: 'Crates not included. Transfer bottles into your own containers.',
    weight: 19,
    price: 9900,
    category: 'glass',
    status: 'counter',
    location: { lat: 6.4474, lng: 3.3903, address: 'Surulere, Lagos' },
    userId: 'u1',
    userName: 'Chidi Okeke',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/png?seed=Chidi&backgroundColor=5341C4',
    createdAt: '2024-12-13T12:05:00Z',
  },
  {
    id: 'l22',
    title: 'Corrugated Cartons from Appliance Delivery',
    description: 'Large appliance cartons, foam separators and protective paper from warehouse deliveries.',
    instruction: 'Foam inserts are separated from paper cartons for easier loading.',
    weight: 21,
    price: 9400,
    category: 'paper',
    status: 'available',
    location: { lat: 6.4281, lng: 3.4219, address: 'Victoria Island, Lagos' },
    userId: 'u2',
    userName: 'Amaka Nwosu',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/png?seed=Amaka&backgroundColor=12B76A',
    createdAt: '2024-12-13T15:55:00Z',
  },
];

db.listings = db.listings.map((listing, index) => enrichListing(listing, index));

if (!db.listings.some((listing) => listing.id === 'l22')) {
  const enrichedExtra = EXTRA_LISTINGS.map((listing, index) =>
    enrichListing(listing, db.listings.length + index)
  );
  db.listings.push(...enrichedExtra);
}

const nowId = (prefix: string) => `${prefix}${Date.now()}`;
const createToken = (userId: string) =>
  `${userId}.${Date.now()}.${Math.random().toString(36).slice(2)}`;

function sortRows(rows: any[], sortKey?: string, order?: 'asc' | 'desc') {
  if (!sortKey) return rows;
  const sorted = [...rows].sort((a, b) => {
    const av = a?.[sortKey];
    const bv = b?.[sortKey];
    if (av === bv) return 0;
    return av > bv ? 1 : -1;
  });
  return order === 'desc' ? sorted.reverse() : sorted;
}

function applyListingFilters(listings: any[], params?: Record<string, any>) {
  if (!params) return listings;
  const { _sort, _order, ...filters } = params;

  let rows = listings.filter((item) =>
    Object.entries(filters).every(([key, value]) => {
      if (value === undefined || value === null || value === '') return true;
      return String(item?.[key]) === String(value);
    })
  );

  rows = sortRows(rows, _sort, _order);
  return rows;
}

function parseListingId(url: string): string | null {
  const match = url.match(/^\/listings\/([^/]+)$/);
  return match?.[1] ?? null;
}

function parseListingAction(url: string): { id: string; action: 'offer' | 'accept' } | null {
  const match = url.match(/^\/listings\/([^/]+)\/(offer|accept)$/);
  if (!match) return null;
  return { id: match[1], action: match[2] as 'offer' | 'accept' };
}

function parseProfileId(url: string): string | null {
  const match = url.match(/^\/auth\/profile\/([^/]+)$/);
  return match?.[1] ?? null;
}

const mockApi = {
  async get(url: string, config?: RequestConfig): ApiResponse<any> {
    if (url === '/leaderboard') {
      return { data: clone(db.leaderboard) };
    }

    if (url === '/listings') {
      const rows = applyListingFilters(db.listings, config?.params);
      return { data: clone(rows) };
    }

    const listingId = parseListingId(url);
    if (listingId) {
      const listing = db.listings.find((row) => row.id === listingId);
      if (!listing) throw new Error('Listing not found');
      return { data: clone(listing) };
    }

    throw new Error(`Mock API: GET ${url} not implemented`);
  },

  async post(url: string, payload?: any): ApiResponse<any> {
    if (url === '/auth/login') {
      const email = String(payload?.email || '').toLowerCase().trim();
      const password = String(payload?.password || '');
      const user = db.users.find((u) => u.email === email);

      if (!email || !password) throw new Error('Email and password are required');
      if (!user || user.password !== password) throw new Error('Invalid email or password');

      const token = createToken(user.id);
      const { password: _pwd, ...safeUser } = user;
      return { data: { user: clone(safeUser), token } };
    }

    if (url === '/auth/register') {
      const email = String(payload?.email || '').toLowerCase().trim();
      const password = String(payload?.password || '');
      const name = String(payload?.name || '').trim();
      const phone = String(payload?.phone || '').trim();

      if (!email || !password || !name || !phone) {
        throw new Error('Name, email, phone and password are required');
      }

      if (db.users.some((u) => u.email === email)) {
        throw new Error('An account with this email already exists');
      }

      const role = payload?.role || 'user';
      const user = {
        id: nowId('u'),
        name,
        email,
        phone,
        password,
        role,
        avatar: `https://api.dicebear.com/7.x/avataaars/png?seed=${encodeURIComponent(name)}&backgroundColor=5341C4`,
        location: payload?.location || null,
        credits: 0,
        totalWeight: 0,
        company: payload?.company || null,
        category: payload?.category || [],
        preference: payload?.preference || [],
        threshold: payload?.threshold || null,
        distance: payload?.distance || null,
        rating: role === 'recycler' ? 0 : undefined,
        totalCollected: role === 'recycler' ? 0 : undefined,
        pickupsCompleted: role === 'recycler' ? 0 : undefined,
        createdAt: new Date().toISOString(),
      };

      db.users.push(user);
      const token = createToken(user.id);
      const { password: _pwd, ...safeUser } = user;
      return { data: { user: clone(safeUser), token } };
    }

    if (url === '/listings') {
      const listing = clone(payload);
      db.listings.push(listing);
      return { data: clone(listing) };
    }

    const action = parseListingAction(url);
    if (action?.action === 'offer') {
      const listing = db.listings.find((row) => row.id === action.id);
      if (!listing) throw new Error('Listing not found');

      const entry = {
        id: nowId('n'),
        offer: Number(payload?.offer),
        message: payload?.message || '',
        from: 'recycler',
        recyclerId: payload?.recyclerId,
        timestamp: new Date().toISOString(),
      };

      listing.status = 'counter';
      listing.counterOffer = Number(payload?.offer);
      listing.recyclers = Array.from(new Set([...(listing.recyclers || []), payload?.recyclerId]));
      listing.negotiationHistory = [...(listing.negotiationHistory || []), entry];

      return { data: { listing: clone(listing), message: 'Offer submitted successfully' } };
    }

    if (action?.action === 'accept') {
      const listing = db.listings.find((row) => row.id === action.id);
      if (!listing) throw new Error('Listing not found');

      const entry = {
        id: nowId('n'),
        offer: listing.counterOffer,
        message: 'Offer accepted',
        from: 'user',
        timestamp: new Date().toISOString(),
      };

      listing.status = 'accepted';
      listing.negotiationHistory = [...(listing.negotiationHistory || []), entry];

      return { data: { listing: clone(listing), message: 'Offer accepted successfully' } };
    }

    throw new Error(`Mock API: POST ${url} not implemented`);
  },

  async patch(url: string, payload?: any): ApiResponse<any> {
    const profileId = parseProfileId(url);
    if (profileId) {
      const user = db.users.find((u) => u.id === profileId);
      if (!user) throw new Error('User not found');
      const { password: _pwd, ...updates } = payload || {};
      Object.assign(user, updates);
      const { password: _p2, ...safeUser } = user;
      return { data: { user: clone(safeUser), message: 'Profile updated successfully' } };
    }

    const listingId = parseListingId(url);
    if (listingId) {
      const listing = db.listings.find((row) => row.id === listingId);
      if (!listing) throw new Error('Listing not found');
      Object.assign(listing, payload || {});
      return { data: clone(listing) };
    }

    throw new Error(`Mock API: PATCH ${url} not implemented`);
  },

  async delete(url: string): ApiResponse<any> {
    const listingId = parseListingId(url);
    if (!listingId) throw new Error(`Mock API: DELETE ${url} not implemented`);

    const idx = db.listings.findIndex((row) => row.id === listingId);
    if (idx === -1) throw new Error('Listing not found');

    db.listings.splice(idx, 1);
    return { data: {} };
  },
};

export default mockApi;
