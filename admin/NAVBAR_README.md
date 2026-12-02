# Hananeel Pastry Themed Navbar

Beautiful, responsive navigation components with bakery branding.

## 🎨 Components Created

1. **`admin/src/components/Navbar.tsx`** - Main sidebar navigation
2. **`admin/src/components/NavItem.tsx`** - Reusable nav item component

## 🎨 Branding Colors

- **Soft Cream**: `#FFF8E7` (background)
- **Golden Brown**: `#C89F6A` (primary/active states)
- **Rich Dark Brown**: `#5E3A1C` (text/secondary)

## ✨ Features

- ✅ Responsive design (mobile & desktop)
- ✅ Collapsible sidebar on desktop
- ✅ Mobile menu with overlay
- ✅ Active link highlighting
- ✅ Smooth hover effects
- ✅ User profile display
- ✅ Logout button
- ✅ Lucide icons
- ✅ Accessibility (ARIA labels)
- ✅ Bakery emoji branding (🥐)

## 📦 Installation

If lucide-react isn't installed yet:

```bash
npm install lucide-react
```

## 🚀 Usage

Replace your current Layout component with the new Navbar:

### Option 1: In App.tsx

```tsx
import Navbar from './components/Navbar';

function App() {
  return (
    <div className="flex">
      <Navbar />
      <main className="flex-1 ml-0 lg:ml-64 p-6 bg-[#FFF8E7] min-h-screen">
        {/* Your routes/pages here */}
      </main>
    </div>
  );
}
```

### Option 2: In Layout Component

Replace the MUI Layout with:

```tsx
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';

const Layout = () => {
  return (
    <div className="flex">
      <Navbar />
      <main className="flex-1 ml-0 lg:ml-64 p-6 bg-[#FFF8E7] min-h-screen transition-all">
        <Outlet />
      </main>
    </div>
  );
};
```

## 📋 Navigation Items

- Dashboard
- Orders
- Menu Management
- Specials (Specialties)
- Gallery
- Messages
- Customers
- Events
- Settings
- Logout

## 🎯 Responsive Behavior

- **Mobile** (< 1024px): Hidden by default, opens with hamburger menu
- **Desktop** (>= 1024px): Always visible, can be collapsed to icon-only
- **Collapsed State**: Shows only icons (80px width)
- **Expanded State**: Shows icons + labels (256px width)

## 🎨 Customization

### Change Colors

```tsx
// In Navbar.tsx, replace:
backgroundColor: '#C89F6A'  // Golden brown
backgroundColor: '#FFF8E7'  // Cream
color: '#5E3A1C'           // Dark brown
```

### Add/Remove Menu Items

Edit the `navItems` array in `Navbar.tsx`:

```tsx
const navItems = [
  { icon: Home, label: 'Your Label', path: '/your-path' },
  // Add more items
];
```

## 🔐 Integration with Auth

The navbar already integrates with `useAuth` hook:
- Displays user name and role
- Logout functionality
- User avatar with initials

## ♿ Accessibility

- Proper ARIA labels on all interactive elements
- Keyboard navigation support
- Focus states
- Screen reader friendly

## 📱 Mobile Menu

- Hamburger button (top-left)
- Full-screen overlay
- Smooth slide-in animation
- Close on overlay click or item selection

## 🎉 Preview

The navbar features:
- 🥐 Croissant emoji logo
- Soft cream background (#FFF8E7)
- Golden brown accents (#C89F6A)
- Smooth hover effects
- Active link highlighting with shadow
- User profile section
- Collapsible on desktop

Perfect for a modern bakery admin dashboard!

