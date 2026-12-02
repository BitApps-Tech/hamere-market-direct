# Quick Fix Checklist - Dashboard & API Connection

## ✅ What Was Fixed

### 1. **Navbar User Profile** ✓
- Fixed user role display to handle both object arrays (`{id, name}`) and string arrays
- Added proper fallback for missing user data
- Now correctly shows user name and role from API

### 2. **Dashboard Loading States** ✓
- Added skeleton loading animations for all stat cards
- Added loading states for Recent Orders and Messages sections
- Improved UX with visual feedback while data loads

### 3. **Dashboard Error Handling** ✓
- Added error message banner when API calls fail
- Shows specific error messages for different endpoints
- Helps users understand when API connection is down

### 4. **Auth Slice Type Safety** ✓
- Updated User interface to properly type roles as objects
- Fixed `hasRole` method to work with both object and string role formats

## 🔧 Quick Setup Guide

### Step 1: Create `.env` file

In the `admin` directory, create a `.env` file:

```env
VITE_API_URL=http://localhost:8000/api/v1
```

### Step 2: Start Laravel API

```bash
cd api
php artisan serve
```

Should start on `http://localhost:8000`

### Step 3: Start Admin App

```bash
cd admin
npm run dev
```

Should start on `http://localhost:3001`

### Step 4: Login

Navigate to `http://localhost:3001/login` and login with your admin credentials.

## 🧪 Testing the Fix

### Option 1: Use the Test Page

1. Open `admin/test-api.html` in your browser
2. Click "Run Tests"
3. Check which endpoints are working/failing

### Option 2: Manual Browser Test

1. Open browser DevTools (F12)
2. Go to Network tab
3. Navigate to `http://localhost:3001/dashboard`
4. Look for API calls to `http://localhost:8000/api/v1/*`
5. Check response status and data

### Option 3: Command Line Test

```bash
# Test if API is accessible
curl http://localhost:8000/api/v1/menu-items

# Should return JSON with data and meta
```

## 🐛 Common Issues & Solutions

### Issue 1: Dashboard shows all zeros

**Cause:** Database is empty or API is not running

**Fix:**
```bash
cd api
php artisan db:seed
# or
php artisan migrate:fresh --seed
```

### Issue 2: "Failed to load some data" error

**Cause:** API is not running or CORS not configured

**Fix:**
1. Check if API is running: `php artisan serve`
2. Check CORS config in `api/config/cors.php`:
   ```php
   'allowed_origins' => ['http://localhost:3001'],
   ```

### Issue 3: 401 Unauthorized on protected routes

**Cause:** Not logged in or token expired

**Fix:**
1. Login again at `/login`
2. Check localStorage for `access_token`
3. Verify JWT is configured in Laravel

### Issue 4: User profile shows "User" / "Admin"

**Cause:** User data not loaded from API or API returns different structure

**Fix:**
1. Check `/api/v1/auth/me` endpoint returns user with roles
2. Verify roles array structure matches:
   ```json
   {
     "data": {
       "user": {
         "id": 1,
         "name": "Admin User",
         "email": "admin@example.com",
         "roles": [
           {
             "id": 1,
             "name": "Super Admin"
           }
         ]
       }
     }
   }
   ```

## 📊 Expected Dashboard Behavior

### When Loading:
- Stat cards show pulsing skeleton loaders
- Recent sections show placeholder items

### When Loaded (with data):
- Numbers appear in stat cards
- Recent orders and messages populate
- No error banners

### When Loaded (no data):
- Stat cards show "0"
- "No orders yet" / "No messages yet" messages appear
- No error banners

### When API Error:
- Red error banner appears at top
- Loading states disappear
- Error details shown

## 🔍 Debugging Tips

1. **Check Redux State:**
   - Install Redux DevTools browser extension
   - View API call states and cached data

2. **Check Network Requests:**
   - Open DevTools → Network tab
   - Filter by "XHR" or "Fetch"
   - Look for requests to API endpoints

3. **Check Console:**
   - Look for error messages
   - RTK Query logs API calls in development

4. **Check API Response Format:**
   All endpoints should return:
   ```json
   {
     "data": [...],
     "meta": {
       "total": 10,
       "per_page": 15,
       "current_page": 1
     }
   }
   ```

## 📝 Files Modified

1. `admin/src/store/slices/authSlice.ts` - Fixed roles interface
2. `admin/src/hooks/useAuth.ts` - Fixed hasRole method
3. `admin/src/components/Navbar.tsx` - Fixed user role display
4. `admin/src/pages/DashboardNew.tsx` - Added loading states and error handling

## ✨ Next Steps

If everything is working:
1. ✅ Dashboard loads with data from API
2. ✅ User profile shows correct name and role
3. ✅ No error messages appear
4. ✅ Loading states work smoothly

If issues persist:
1. Check `API_CONNECTION_GUIDE.md` for detailed troubleshooting
2. Run `test-api.html` to diagnose specific endpoint issues
3. Check Laravel logs: `api/storage/logs/laravel.log`
4. Verify database has data: `php artisan db:seed`

## 🎯 Success Criteria

You know it's working when:
- ✅ Dashboard shows actual numbers (not all zeros)
- ✅ User name appears in sidebar (not "User")
- ✅ User role appears in sidebar (not just "Admin")
- ✅ Recent orders/messages show real data
- ✅ No red error banners
- ✅ Loading states appear briefly then disappear

