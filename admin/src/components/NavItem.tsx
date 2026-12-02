/**
 * Reusable Navigation Item Component
 * For Hamere Market Admin Sidebar
 */

import { NavLink } from 'react-router-dom';
import { LucideIcon } from 'lucide-react';

interface NavItemProps {
  icon: LucideIcon;
  label: string;
  path: string;
  isCollapsed?: boolean;
}

const NavItem = ({ icon: Icon, label, path, isCollapsed = false }: NavItemProps) => {
  return (
    <NavLink
      to={path}
      className={({ isActive }) =>
        `flex items-center gap-3 px-4 py-3 mb-1 rounded-xl transition-all ${
          isActive
            ? 'shadow-md'
            : 'hover:shadow-sm'
        }`
      }
      style={({ isActive }) => ({
        backgroundColor: isActive ? '#C89F6A' : 'transparent',
        color: isActive ? '#FFFFFF' : '#5E3A1C',
      })}
      onMouseEnter={(e) => {
        const target = e.currentTarget;
        const isActive = target.classList.contains('active');
        if (!isActive) {
          target.style.backgroundColor = '#FFF8E7';
        }
      }}
      onMouseLeave={(e) => {
        const target = e.currentTarget;
        const isActive = target.classList.contains('active');
        if (!isActive) {
          target.style.backgroundColor = 'transparent';
        }
      }}
      aria-label={label}
    >
      <Icon size={20} />
      {!isCollapsed && <span className="font-medium">{label}</span>}
    </NavLink>
  );
};

export default NavItem;

