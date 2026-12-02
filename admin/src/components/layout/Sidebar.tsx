/**
 * Enhanced Sidebar for Hamere Market Admin
 * Works with Topbar layout
 */

import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  ShoppingBag,
  Coffee,
  Star,
  Image,
  MessageSquare,
  Settings,
  Folder,
  X,
  Users,
  ChevronDown,
  ChevronRight,
  Shield,
  Key,
  List,
  Calendar,
  ChefHat,
  UserCircle,
  Send,
  FileText,
  Bell,
  ClipboardList,
  PackageSearch,
  Package,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItem {
  icon: any;
  label: string;
  path?: string;
  submenu?: NavItem[];
  permission?: string;
}

const navItems: NavItem[] = [
  { icon: Home, label: 'Dashboard', path: '/dashboard' },
  { icon: Bell, label: 'Notifications', path: '/notifications' },
  { icon: ShoppingBag, label: 'Orders', path: '/orders', permission: 'orders.view' },
  { icon: PackageSearch, label: 'Sourcing', path: '/sourcing', permission: 'orders.view' },
  { 
    icon: Package, 
    label: 'Products',
    permission: 'menu.view',
    submenu: [
      { icon: List, label: 'Categories', path: '/menu', permission: 'menu.view' },
      { icon: Coffee, label: 'Products', path: '/menu/items', permission: 'menu.view' },
    ]
  },
  { icon: Star, label: 'Specialties', path: '/specialties', permission: 'specialties.view' },
  { icon: Image, label: 'Gallery', path: '/gallery', permission: 'gallery.view' },
  { icon: MessageSquare, label: 'Messages', path: '/messages', permission: 'messages.view' },
  { icon: ClipboardList, label: 'Feedback', path: '/feedback', permission: 'feedback.view' },
  { icon: Folder, label: 'Media Library', path: '/media', permission: 'media.view' },
  { icon: Calendar, label: 'Events', path: '/events', permission: 'events.view' },
  { icon: ChefHat, label: 'Catering', path: '/catering', permission: 'catering.view' },
  { icon: UserCircle, label: 'Customers', path: '/customers', permission: 'customers.view' },
  { 
    icon: MessageSquare, 
    label: 'SMS',
    permission: 'sms.view',
    submenu: [
      { icon: Send, label: 'Send SMS', path: '/sms', permission: 'sms.send' },
      { icon: FileText, label: 'SMS Logs', path: '/sms-logs', permission: 'sms.view' },
    ]
  },
  { 
    icon: Users, 
    label: 'Users',
    permission: 'users.view',
    submenu: [
      { icon: Users, label: 'All Users', path: '/users', permission: 'users.view' },
      { icon: Shield, label: 'Roles', path: '/roles', permission: 'roles.view' },
      { icon: Key, label: 'Permissions', path: '/permissions', permission: 'permissions.view' },
    ]
  },
  { icon: Settings, label: 'Settings', path: '/settings', permission: 'settings.view' },
];

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null)
  const { user } = useAuth()

  // Get user permissions
  const userPermissions = user?.permissions || []
  
  // Debug logging
  console.log('User object:', user)
  console.log('User roles:', user?.roles)
  console.log('User permissions:', userPermissions)
  
  // Check if user has permission
  const hasPermission = (permission?: string): boolean => {
    if (!permission) return true // No permission required (e.g., Dashboard)
    
    // Super admin or admin role has access to everything
    const userRoles = user?.roles || []
    const isAdmin = userRoles.some((role: any) => {
      const roleName = typeof role === 'string' ? role : role?.name || ''
      const normalizedRole = roleName.toLowerCase().trim()
      return normalizedRole === 'super admin' || normalizedRole === 'admin' || normalizedRole === 'superadmin'
    })
    
    if (isAdmin) {
      console.log(`Admin role detected - granting access to ${permission}`)
      return true
    }
    
    // Check if user has the specific permission
    const hasSpecific = userPermissions.includes(permission)
    console.log(`Checking permission ${permission}: ${hasSpecific}`)
    return hasSpecific
  }

  // Filter nav items based on permissions
  const filterNavItems = (items: NavItem[]): NavItem[] => {
    return items
      .filter(item => hasPermission(item.permission))
      .map(item => {
        // If item has submenu, filter it
        if (item.submenu) {
          const filteredSubmenu = item.submenu.filter(subItem => hasPermission(subItem.permission))
          // Only show parent if at least one submenu item is accessible
          if (filteredSubmenu.length === 0) {
            return null
          }
          // Return new object with filtered submenu
          return { ...item, submenu: filteredSubmenu }
        }
        return item
      })
      .filter((item): item is NavItem => item !== null)
  }

  const visibleNavItems = filterNavItems(navItems)

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-screen w-64 bg-card text-foreground shadow-lg transition-transform duration-300 z-50
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          border-r border-border
        `}
        style={{ backgroundColor: 'hsl(var(--card))' }}
      >
        {/* Logo Section */}
        <div className="h-16 flex items-center justify-center border-b border-border bg-primary">
          <div className="flex items-center gap-3 px-4">
            {/* Logo Image */}
            <img 
              src="/logo.png" 
              alt="Hamere Market Logo" 
              className="w-10 h-10 object-contain"
              onError={(e) => {
                // Fallback to emoji if image fails to load
                const img = e.currentTarget as HTMLImageElement;
                img.style.display = 'none';
                const fallback = img.nextElementSibling;
                if (fallback) fallback.classList.remove('hidden');
              }}
            />
            {/* Fallback emoji (hidden by default) */}
            <span className="text-2xl hidden">🥐</span>
            
            {/* Text */}
            <div className="text-left">
              <h1 className="text-primary-foreground text-lg font-bold tracking-wide">
                Hamere Market
              </h1>
              <p className="text-primary-foreground/90 text-[10px] tracking-widest uppercase">
              Pastry is Magic 💫
              </p>
            </div>
          </div>

          {/* Mobile Close Button */}
          <button
            onClick={onClose}
            className="lg:hidden absolute top-4 right-4 p-2 rounded-lg text-primary-foreground hover:bg-primary-foreground/10"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto py-4 px-3" style={{ height: 'calc(100vh - 64px)' }}>
          <div className="space-y-1">
            {visibleNavItems.map((item) => (
              <div key={item.label}>
                {item.submenu ? (
                  /* Menu with Submenu */
                  <div>
                    <button
                      onClick={() => setExpandedMenu(expandedMenu === item.label ? null : item.label)}
                      className="flex items-center justify-between w-full gap-3 px-4 py-3 mb-1 rounded-xl transition-all text-foreground hover:bg-muted"
                    >
                      <div className="flex items-center gap-3">
                        <item.icon size={20} />
                        <span className="font-medium">{item.label}</span>
                      </div>
                      {expandedMenu === item.label ? (
                        <ChevronDown size={16} />
                      ) : (
                        <ChevronRight size={16} />
                      )}
                    </button>
                    {expandedMenu === item.label && (
                      <div className="ml-4 space-y-1 mt-1">
                        {item.submenu.map((subItem) => (
                          <NavLink
                            key={subItem.path}
                            to={subItem.path || '/'}
                            onClick={() => onClose()}
                            className={({ isActive }) =>
                              `flex items-center gap-3 px-4 py-2 mb-1 rounded-lg transition-all text-sm ${
                                isActive
                                  ? 'bg-accent text-foreground shadow-sm'
                                  : 'text-foreground hover:bg-muted'
                              }`
                            }
                          >
                            <subItem.icon size={18} />
                            <span className="font-medium">{subItem.label}</span>
                          </NavLink>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  /* Regular Menu Item */
                  <NavLink
                    to={item.path!}
                    onClick={() => onClose()}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-3 mb-1 rounded-xl transition-all ${
                        isActive
                          ? 'bg-accent text-foreground shadow-sm'
                          : 'text-foreground hover:bg-muted hover:shadow-sm'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <item.icon size={20} />
                        <span className="font-medium">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                )}
              </div>
            ))}
          </div>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;

