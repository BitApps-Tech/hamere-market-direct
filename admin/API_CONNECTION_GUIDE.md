# API Connection Setup Guide

## Prerequisites

1. **Laravel API must be running** on `http://localhost:8000`
2. **Admin app must have environment variables configured**

## Setup Steps

### 1. Configure Environment Variables

Create a `.env` file in the `admin` directory with the following content:

```env
VITE_API_URL=http://localhost:8000/api/v1
```

**Note:** The `.env` file is gitignored for security reasons. Make sure to create it locally.

### 2. Start the Laravel API

From the project root, navigate to the `api` directory and run:

```bash
cd api
php artisan serve
```

This will start the Laravel API on `http://localhost:8000`

### 3. Seed the Database (If needed)

To test with sample data:

```bash
cd api
php artisan migrate:fresh --seed
```

This will create sample:
- Users (admin user)
- Menu categories and items
- Specialties
- Gallery items
- Messages
- Orders

### 4. Start the Admin App

From the `admin` directory:

```bash
cd admin
npm run dev
```

The admin app should start on `http://localhost:3001`

### 5. Login

Default admin credentials (after seeding):
- Email: `admin@hananeel.com` or check your seeder
- Password: Check your database seeder for the default password

## Troubleshooting

### Issue: "Failed to load some data" error

**Possible causes:**
1. Laravel API is not running
2. CORS is not configured properly
3. Database is empty

**Solutions:**
1. Check if API is running: `curl http://localhost:8000/api/v1/menu-items`
2. Check Laravel logs: `api/storage/logs/laravel.log`
3. Verify CORS configuration in `api/config/cors.php`
4. Run seeders to populate database

### Issue: Dashboard shows all zeros

**Cause:** Database is empty

**Solution:** Run database seeders:
```bash
cd api
php artisan db:seed
```

### Issue: 401 Unauthorized errors

**Possible causes:**
1. Not logged in
2. Token expired
3. Invalid credentials

**Solutions:**
1. Clear localStorage and login again
2. Check if JWT is configured properly in Laravel
3. Verify token is being sent in Authorization header

## Verifying API Endpoints

Test the following endpoints to ensure API is working:

```bash
# Test public endpoint (should work without auth)
curl http://localhost:8000/api/v1/menu-items

# Test with authentication (replace TOKEN with your actual token)
curl -H "Authorization: Bearer TOKEN" http://localhost:8000/api/v1/orders
```

## Expected API Response Format

All API endpoints should return data in this format:

```json
{
  "data": [...],
  "meta": {
    "total": 10,
    "per_page": 15,
    "current_page": 1,
    "last_page": 1
  }
}
```

If your API returns different format, you may need to adjust the dashboard code.

## Network Tab Debugging

Open browser DevTools (F12) → Network tab to see:
1. API requests being made
2. Response status codes
3. Response data
4. Error messages

Look for requests to `http://localhost:8000/api/v1/*`

## Redux DevTools

Install Redux DevTools browser extension to:
1. See API call state (loading, success, error)
2. Inspect cached data
3. Debug state changes

## Quick Test Commands

Test if services are running:

```bash
# Test Laravel API
curl http://localhost:8000/health || echo "Laravel API is NOT running"

# Test Admin app
curl http://localhost:3001 || echo "Admin app is NOT running"
```

## Environment Variables Reference

The admin app uses Vite, so all environment variables must be prefixed with `VITE_`:

- `VITE_API_URL`: Base URL for API calls (default: `http://localhost:8000/api/v1`)

**Important:** After changing `.env` file, restart the dev server for changes to take effect.

