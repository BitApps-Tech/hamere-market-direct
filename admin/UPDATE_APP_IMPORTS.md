# Update App.tsx to Use New Beautiful Pages

## Quick Update Guide

### Step 1: Open `src/App.tsx`

### Step 2: Change these imports:

**From:**
```tsx
import Dashboard from './pages/Dashboard';
import MenuCategories from './pages/MenuCategories';
import MenuItems from './pages/MenuItems';
import Specialties from './pages/Specialties';
import Gallery from './pages/Gallery';
import Orders from './pages/Orders';
import Messages from './pages/Messages';
```

**To:**
```tsx
import Dashboard from './pages/DashboardNew';
import MenuCategories from './pages/MenuCategoriesNew';
import MenuItems from './pages/MenuItemsNew';
import Specialties from './pages/SpecialtiesNew';
import Gallery from './pages/GalleryNew';
import Orders from './pages/OrdersNew';
import Messages from './pages/MessagesNew';
```

### Step 3: Save the file

### Step 4: Restart dev server

```powershell
# Press Ctrl+C to stop current server
npm run dev
```

### Step 5: Refresh browser

That's it! You'll now see the beautiful Hananeel Pastry themed pages!

---

## What Changes

### Visual Changes:
- ✅ Cream & brown color scheme (#FFF8E7, #C89F6A, #5E3A1C)
- ✅ Rounded corners everywhere (2xl)
- ✅ Smooth shadows and hover effects
- ✅ Better spacing and typography
- ✅ Bakery-themed design
- ✅ More modern look

### Functional Changes:
- ✅ Same CRUD operations
- ✅ Same API integration
- ✅ Same data flow
- ✅ Better UX
- ✅ Responsive design
- ✅ Loading states
- ✅ Empty states

**Everything works exactly the same - just looks way better!** ✨

