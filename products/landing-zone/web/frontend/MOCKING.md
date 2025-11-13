# API Mocking Guide

This frontend uses **Mock Service Worker (MSW)** to mock API responses, allowing you to develop and design the UI without needing a backend.

## Quick Start

### 1. Enable Mocking

Create a `.env.local` file (or update existing):

```bash
# Enable mocking
NEXT_PUBLIC_ENABLE_MOCKING=true

# API URL (not used when mocking, but required)
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Initialize MSW (First Time Only)

On first run, MSW will generate the service worker file. You may need to run:

```bash
npm run dev
```

Then visit the app - MSW will automatically set up the service worker.

### 4. Start Development Server

```bash
npm run dev
```

The app will now use mock data instead of making real API calls!

## How It Works

- **MSW intercepts** all API requests
- **Returns mock data** defined in `src/mocks/handlers.ts`
- **No backend needed** - everything works in the browser

## Mock Data

Mock data is defined in `src/mocks/handlers.ts`:

- **5 sample accounts** (AWS, Azure, GCP)
- **Dashboard stats** with realistic numbers
- **Activity feed** with sample activities
- **Login** works with any email/password

## Customizing Mock Data

Edit `src/mocks/handlers.ts` to:

1. Add more accounts
2. Change dashboard stats
3. Modify activity feed
4. Add more mock endpoints

Example:

```typescript
const mockAccounts: Account[] = [
  {
    id: '1',
    name: 'my-account',
    cloudProvider: 'aws',
    // ... add your custom data
  },
  // Add more accounts...
];
```

## Switching Between Mock and Real API

### Use Mocking (No Backend)
```bash
# .env.local
NEXT_PUBLIC_ENABLE_MOCKING=true
```

### Use Real Backend
```bash
# .env.local
NEXT_PUBLIC_ENABLE_MOCKING=false
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Mock Endpoints

All endpoints are mocked:

- `POST /api/v1/auth/login` - Login (any email/password works)
- `GET /api/v1/accounts` - List accounts (supports ?provider= filter)
- `GET /api/v1/accounts/:id` - Get account details
- `POST /api/v1/provision` - Provision new account
- `DELETE /api/v1/accounts/:id` - Delete account
- `GET /api/v1/dashboard/summary` - Dashboard stats
- `GET /api/v1/activity` - Activity feed
- `GET /api/v1/policies` - Policies (empty for now)
- `GET /api/v1/security/findings` - Security findings (empty for now)
- `GET /api/v1/costs` - Costs (empty for now)

## Testing Login

You can login with **any email and password**:

- Email: `admin@example.com`
- Password: `password123`

Or any other credentials - the mock accepts everything!

## Troubleshooting

### Mocking Not Working?

1. Check `.env.local` has `NEXT_PUBLIC_ENABLE_MOCKING=true`
2. Restart the dev server
3. Check browser console for MSW messages
4. Clear browser cache and reload

### Service Worker Issues?

1. Check `public/mockServiceWorker.js` exists
2. If not, MSW will create it on first run
3. Check browser DevTools > Application > Service Workers

### Want to Disable Mocking?

Set `NEXT_PUBLIC_ENABLE_MOCKING=false` in `.env.local` and restart.

## Next Steps

1. **Design UI** - Work on components and layouts
2. **Add More Mocks** - Add mock data for policies, security, costs
3. **Test Flows** - Test provisioning, account management, etc.
4. **Connect Real API** - When backend is ready, disable mocking

## Benefits

✅ **No backend needed** - Design UI independently  
✅ **Fast iteration** - No API delays  
✅ **Consistent data** - Same mock data every time  
✅ **Easy testing** - Test all UI states  
✅ **Offline development** - Work without network  

Enjoy designing! 🎨

