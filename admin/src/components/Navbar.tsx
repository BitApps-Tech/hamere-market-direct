/**
 * Hamere Market Admin Navbar
 * Beautiful sidebar navigation with bakery-themed branding
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Home, 
  ShoppingBag, 
  Image, 
  MessageSquare, 
  Settings, 
  LogOut,
  Menu as MenuIcon,
  X,
  Star,
  Coffee,
  Users,
  Calendar,
  ClipboardList,
} from 'lucide-react';
import NavItem from './NavItem';
import { useAuth } from '../hooks/useAuth';

const Navbar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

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
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-screen bg-white shadow-lg transition-all duration-300 z-50
          ${isCollapsed ? 'w-20' : 'w-64'}
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
        style={{
          borderRight: '1px solid rgba(200, 159, 106, 0.2)',
        }}
      >
        {/* Logo Section */}
        <div
          className="flex items-center justify-center h-20 border-b transition-all"
          style={{
            backgroundColor: '#C89F6A',
            borderBottomColor: 'rgba(94, 58, 28, 0.2)',
          }}
        >
          {!isCollapsed ? (
            <div className="text-center px-4">
              <h1 className="text-white text-2xl font-bold tracking-wide">
                🥐 
              </h1>
              <p className="text-white/90 text-xs tracking-widest uppercase mt-0.5">
              Hamere Market
              </p>
            </div>
          ) : (
            <div className="text-white text-3xl">🥐</div>
          )}
        </div>

        {/* User Info */}
        {!isCollapsed && (
          <div
            className="px-4 py-4 border-b"
            style={{
              backgroundColor: '#FFF8E7',
              borderBottomColor: 'rgba(200, 159, 106, 0.2)',
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-lg shadow-md"
                style={{ backgroundColor: '#C89F6A' }}
              >
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate" style={{ color: '#5E3A1C' }}>
                  {user?.name || 'User'}
                </p>
                <p className="text-xs truncate" style={{ color: '#C89F6A' }}>
                  {user?.roles && user.roles.length > 0 
                    ? (typeof user.roles[0] === 'object' ? user.roles[0].name : user.roles[0])
                    : 'Admin'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          {navItems.map((item) => (
            <NavItem
              key={item.path}
              icon={item.icon}
              label={item.label}
              path={item.path}
              isCollapsed={isCollapsed}
            />
          ))}
        </nav>

        {/* Logout Button */}
        <div className="p-3 border-t" style={{ borderTopColor: 'rgba(200, 159, 106, 0.2)' }}>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:shadow-md"
            style={{
              backgroundColor: '#FFF8E7',
              color: '#5E3A1C',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#C89F6A';
              e.currentTarget.style.color = '#FFFFFF';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#FFF8E7';
              e.currentTarget.style.color = '#5E3A1C';
            }}
            aria-label="Logout"
          >
            <LogOut size={20} />
            {!isCollapsed && <span className="font-medium">Logout</span>}
          </button>
        </div>

        {/* Toggle Button (Desktop) */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden lg:flex absolute -right-3 top-24 w-6 h-6 items-center justify-center rounded-full shadow-lg transition-all hover:scale-110"
          style={{
            backgroundColor: '#C89F6A',
            color: '#FFFFFF',
          }}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? '→' : '←'}
        </button>
      </aside>

      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg shadow-lg"
        style={{
          backgroundColor: '#C89F6A',
          color: '#FFFFFF',
        }}
        aria-label="Toggle menu"
      >
        {isMobileOpen ? <X size={24} /> : <MenuIcon size={24} />}
      </button>
    </>
  );
};

export default Navbar;

