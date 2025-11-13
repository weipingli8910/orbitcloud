# OrbitCloud Landing Zone - Frontend

React/Next.js frontend application for managing multi-cloud landing zones.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **UI**: Tailwind CSS + shadcn/ui components
- **State Management**: Zuscd tand
- **Data Fetching**: TanStack Query (React Query)
- **Forms**: React Hook Form + Zod
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn or pnpm

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local
```

### Development with Mocking (Recommended for UI Design)

**No backend needed!** The app uses Mock Service Worker (MSW) to mock API responses.

```bash
# Make sure .env.local has:
NEXT_PUBLIC_ENABLE_MOCKING=true

# Start development server
npm run dev

# Open http://localhost:3000
# Login with any email/password (e.g., admin@example.com / password123)
```

See [MOCKING.md](./MOCKING.md) for detailed mocking guide.

### Development with Real Backend

```bash
# In .env.local, set:
NEXT_PUBLIC_ENABLE_MOCKING=false
NEXT_PUBLIC_API_URL=http://localhost:3001

# Start development server
npm run dev
```

### Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── dashboard/         # Dashboard page
│   ├── accounts/         # Account management
│   ├── provision/        # Provisioning wizard
│   ├── policies/         # Policy management
│   ├── security/         # Security dashboard
│   ├── costs/           # Cost management
│   └── login/           # Login page
│
├── components/           # React components
│   ├── ui/              # Base UI components
│   ├── dashboard/      # Dashboard components
│   ├── accounts/       # Account components
│   └── provision/      # Provisioning components
│
└── lib/                 # Utilities and helpers
    ├── api/            # API client
    ├── hooks/          # Custom React hooks
    ├── store/         # Zustand stores
    ├── types/          # TypeScript types
    └── utils/          # Utility functions
```

## Features

- ✅ Multi-cloud dashboard
- ✅ Account provisioning
- ✅ Account management
- ✅ Policy management (coming soon)
- ✅ Security dashboard (coming soon)
- ✅ Cost management (coming soon)

## API Integration

The frontend expects a REST API at `NEXT_PUBLIC_API_URL`. See the API design documentation for endpoint details.

## Environment Variables

- `NEXT_PUBLIC_API_URL`: Backend API URL (default: http://localhost:3001)

## Development

### Adding New Pages

1. Create page in `src/app/[page-name]/page.tsx`
2. Add route to navigation (if needed)
3. Create components in `src/components/[feature]/`

### Adding New Components

1. Create component in appropriate `src/components/` directory
2. Use TypeScript for type safety
3. Follow existing component patterns

### State Management

- Use Zustand for global state (`src/lib/store/`)
- Use TanStack Query for server state (`src/lib/hooks/`)
- Use React state for local component state

## Next Steps

1. Implement authentication guard
2. Add layout with sidebar navigation
3. Complete remaining pages (policies, security, costs)
4. Add real-time updates (WebSocket)
5. Add error boundaries
6. Add loading states
7. Add unit tests

