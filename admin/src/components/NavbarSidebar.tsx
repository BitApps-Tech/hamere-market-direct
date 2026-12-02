/**
 * Hamere Market Sidebar Navigation (for Hybrid Layout)
 * Beautiful sidebar without top user section (that's in AppBar)
 */

import { useState } from 'react';
import { 
  Home, 
  ShoppingBag, 
  Image, 
  MessageSquare, 
  Settings, 
  Star,
  Coffee,
  Menu as MenuIconLucide,
  X,
  ClipboardList,
} from 'lucide-react';
import NavItem from './NavItem';

interface NavbarSidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

const NavbarSidebar = ({ mobileOpen = false, onMobileClose }: NavbarSidebarProps) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navItems = [
    { icon: Home, label: 'Dashboard', path: '/dashboard' },
    { icon: ShoppingBag, label: 'Orders', path: '/orders' },
    { icon: Coffee, label: 'Menu Categories', path: '/menu' },
    { icon: Coffee, label: 'Menu Items', path: '/menu/items' },
    { icon: Star, label: 'Specialties', path: '/specialties' },
    { icon: Image, label: 'Gallery', path: '/gallery' },
    { icon: MessageSquare, label: 'Messages', path: '/messages' },
    { icon: ClipboardList, label: 'Feedback', path: '/feedback' },
    { icon: Image, label: 'Media Library', path: '/media' },
    { icon: Settings, label: 'Settings', path: '/settings' },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onMobileClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-screen bg-white shadow-lg transition-all duration-300 z-50
          ${isCollapsed ? 'w-20' : 'w-64'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
        style={{
          borderRight: '1px solid rgba(200, 159, 106, 0.2)',
        }}
      >
        {/* Logo Section */}
        <div
          className="flex items-center justify-center h-16 border-b transition-all"
          style={{
            backgroundColor: '#C89F6A',
            borderBottomColor: 'rgba(94, 58, 28, 0.2)',
          }}
        >
          {!isCollapsed ? (
            <div className="text-center px-4">
              <h1 className="text-white text-xl font-bold tracking-wide flex items-center justify-center gap-2">
                <span className="text-2xl">🥐</span>
                <span>Hamere Market</span>
              </h1>
              <p className="text-white/90 text-[10px] tracking-widest uppercase">
                Sweet Retreat
              </p>
            </div>
          ) : (
            <div className="text-white text-3xl">🥐</div>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto py-4 px-3" style={{ height: 'calc(100vh - 64px)' }}>
          <div className="space-y-1">
            {navItems.map((item) => (
              <NavItem
                key={item.path}
                icon={item.icon}
                label={item.label}
                path={item.path}
                isCollapsed={isCollapsed}
              />
            ))}
          </div>
        </nav>

        {/* Toggle Button (Desktop) */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden lg:flex absolute -right-3 top-20 w-6 h-6 items-center justify-center rounded-full shadow-lg transition-all hover:scale-110"
          style={{
            backgroundColor: '#C89F6A',
            color: '#FFFFFF',
          }}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? '→' : '←'}
        </button>

        {/* Mobile Close Button */}
        <button
          onClick={onMobileClose}
          className="lg:hidden absolute top-4 right-4 p-2 rounded-lg text-white"
        >
          <X size={20} />
        </button>
      </aside>
    </>
  );
};

export default NavbarSidebar;

