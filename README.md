# WMG — Waste Management & Green

Nigeria's smartest recycling marketplace. Connecting households with recycling companies to turn waste into value.

## Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Expo Go app (iOS/Android) OR Android/iOS simulator

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Everything
```bash
npm run dev
```
This starts the mock API server (port 3001) and the Expo development server simultaneously.

One-command mobile mode (recommended for physical devices):
```bash
npm run mobile
```
This starts the mock API server, opens a public API tunnel, then launches Expo with that API URL automatically.

Fastest MVP mode (no backend required):
```bash
npm run mobile:mock
```
This runs the app with an in-app mock API (auth/listings/leaderboard) and no json-server/network dependency.

If Expo tunnel is unstable in your environment, use LAN mode instead:
```bash
npm run mobile:mock:lan
```

Or start them separately:
```bash
# Terminal 1 — API Server
npm run server

# Terminal 2 — Expo App
npm start
```

### 3. Open the App
- **Expo Go (recommended)**: Scan the QR code with Expo Go on your phone
- **iOS Simulator**: Press `i` in the terminal
- **Android Emulator**: Press `a` in the terminal

> **Physical Device Note**: `localhost` on your phone points to the phone itself. Use your machine LAN URL (shown by `npm run server` as `Mobile API URL`) in `.env`, e.g. `EXPO_PUBLIC_API_URL=http://192.168.1.X:3001`.

> **Remote/Container Note (important)**: If your workspace runs in a VM/container (for example IPs like `172.19.x.x`), your phone usually cannot reach that private network directly. Expose the API with a tunnel, then set `.env` to the tunnel URL:
>
> ```bash
> npm run server
> npx localtunnel --port 3001
> # copy "your url is: https://....loca.lt"
> # set EXPO_PUBLIC_API_URL=https://....loca.lt
> npm run start:tunnel
> ```

---

## Demo Accounts

| Account | Email | Password | Role |
|---------|-------|----------|------|
| Household User | `user@wmg.com` | `password123` | User |
| Recycling Company | `recycler@wmg.com` | `password123` | Recycler |
| Another User | `amaka@wmg.com` | `password123` | User |

---

## Features

### For Households (Users)
- **Post Waste Listings**: Add waste items with photos, weight, price, and pickup instructions
- **Receive Offers**: Recyclers make offers; accept, decline, or counter-negotiate
- **Track Progress**: Monitor active listings and earnings
- **Leaderboard**: Compete with community members for recycling impact

### For Recycling Companies (Recyclers)
- **Browse Available Waste**: Filter by category, location, and status
- **Map View**: See all available listings plotted geographically
- **Make Offers**: Submit offers with custom pricing and messages
- **Offer History**: Track all submitted offers and their statuses

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile | Expo SDK 54 + Expo Router 6 |
| Language | TypeScript |
| State | Zustand (auth) + React Query (server state) |
| API | json-server with custom auth middleware |
| UI | React Native + expo-linear-gradient + @expo/vector-icons |
| Storage | expo-secure-store |
| Maps | react-native-maps (with graceful fallback) |

---

## Project Structure

```
wmg-expo/
├── app/
│   ├── (auth)/          # Welcome, Login, Register
│   └── (app)/           # Home, Listings, Map, Requests, Profile
├── components/
│   ├── ui/              # Button, Input, Badge, Card, EmptyState
│   ├── listings/        # ListingCard
│   └── home/            # StatCard, ActionCard
├── constants/           # Colors, categories
├── services/            # API client, auth/listing services
├── store/               # Zustand auth store
├── types/               # TypeScript types
└── server/
    ├── db.json          # Mock database (seed data)
    └── server.js        # json-server + custom auth endpoints
```

---

## API Endpoints (json-server)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/auth/login` | Login with email/password |
| POST | `/auth/register` | Create new account |
| PATCH | `/auth/profile/:id` | Update user profile |
| GET | `/listings` | Get all listings |
| POST | `/listings` | Create new listing |
| GET | `/listings/:id` | Get single listing |
| PATCH | `/listings/:id` | Update listing |
| DELETE | `/listings/:id` | Delete listing |
| POST | `/listings/:id/offer` | Make an offer on a listing |
| POST | `/listings/:id/accept` | Accept a counter offer |
| GET | `/leaderboard` | Get leaderboard data |
