/**
 * Admin Layout with Hamere Market Themed Navbar
 * Replaces MUI Layout with custom Tailwind design
 */

import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

const AdminLayout = () => {
  return (
    <div className="flex min-h-screen" style={{ backgroundColor: '#FFF8E7' }}>
      <Navbar />
      <main className="flex-1 ml-0 lg:ml-64 transition-all duration-300">
        {/* Top spacing for mobile menu button */}
        <div className="lg:hidden h-16" />
        
        {/* Main content */}
        <div className="p-4 md:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;

