# MSW Mocking Troubleshooting

## Issue: 404 Errors for API Calls

If you see 404 errors like:
```
GET /api/v1/dashboard/summary 404
GET /api/v1/activity?limit=10 404
```

This means MSW is not intercepting requests. Follow these steps:

### 1. Check Environment Variable

Make sure `.env.local` has:
```bash
NEXT_PUBLIC_ENABLE_MOCKING=true
```

### 2. Check Browser Console

Open browser DevTools (F12) and check:
- Look for "✅ MSW: Mocking enabled" message
- Check for any MSW errors
- Check Service Workers tab (Application > Service Workers)

### 3. Register Service Worker

The service worker file should be at `public/mockServiceWorker.js`. If missing:

```bash
npx msw init public/ --save
```

### 4. Clear Browser Cache

1. Open DevTools (F12)
2. Go to Application tab
3. Click "Clear storage"
4. Check "Service Workers" and "Cache Storage"
5. Click "Clear site data"
6. Reload the page

### 5. Check Service Worker Registration

1. Open DevTools (F12)
2. Go to Application > Service Workers
3. You should see `mockServiceWorker.js` registered
4. If not, try:
   - Unregister any existing service workers
   - Reload the page
   - Check console for errors

### 6. Verify MSW is Running

In browser console, you should see:
```
✅ MSW: Mocking enabled - API requests will be intercepted
```

If you don't see this:
- Check `.env.local` has `NEXT_PUBLIC_ENABLE_MOCKING=true`
- Restart dev server: `npm run dev`
- Hard refresh: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)

### 7. Check Network Tab

1. Open DevTools > Network tab
2. Make a request (e.g., go to dashboard)
3. Look for requests to `/api/v1/...`
4. Check if they show as "200" (mocked) or "404" (not mocked)

### 8. Manual Service Worker Registration

If automatic registration fails, try:

1. Open browser console
2. Run:
```javascript
navigator.serviceWorker.register('/mockServiceWorker.js')
  .then(reg => console.log('SW registered:', reg))
  .catch(err => console.error('SW registration failed:', err));
```

### 9. Check File Paths

Make sure:
- `public/mockServiceWorker.js` exists
- `src/mocks/handlers.ts` exists
- `src/mocks/browser.ts` exists
- `src/app/mock-provider.tsx` exists

### 10. Restart Everything

If nothing works:
```bash
# Stop dev server (Ctrl+C)
# Clear Next.js cache
rm -rf .next

# Restart
npm run dev
```

Then:
1. Hard refresh browser (Cmd+Shift+R)
2. Check console for MSW messages
3. Check Service Workers tab

## Still Not Working?

1. Check that you're in development mode (`npm run dev`, not `npm run build`)
2. MSW only works in browser - server-side rendering won't use mocks
3. Make sure you're accessing the app (not just the API directly)
4. Try a different browser to rule out browser-specific issues

## Alternative: Use a Simple Mock API

If MSW continues to cause issues, you can temporarily use a simple mock:

1. Create `src/lib/api/mockClient.ts` with mock responses
2. Update `src/lib/api/client.ts` to use mock client when mocking is enabled
3. This bypasses MSW but still gives you mock data

