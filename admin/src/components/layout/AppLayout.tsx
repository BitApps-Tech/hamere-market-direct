/**
 * Enhanced App Layout with Topbar + Sidebar
 * Hamere Market Admin
 */

import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background text-foreground transition-colors w-full max-w-full overflow-x-hidden">
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-1 lg:ml-64 transition-all duration-300 flex flex-col w-full max-w-full min-w-0 bg-background">
        {/* Topbar */}
        <Topbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        {/* Page Content */}
        <main className="pt-16 flex-1 w-full max-w-full min-w-0 bg-background">
          <div className="w-full max-w-full overflow-x-hidden min-w-0">
            <Outlet />
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-border bg-card py-3 sm:py-4 px-4 sm:px-6 lg:px-8 mt-auto">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-xs sm:text-sm text-foreground opacity-70 text-center">
            <span>© 2026</span>
            <span className="hidden sm:inline">·</span>
            <a 
              href="https://bitappstech.com/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary hover:text-primary/80 font-semibold transition-colors hover:underline"
            >
              BitApps Tech
            </a>
            <span className="hidden sm:inline">·</span>
            <span>All rights reserved</span>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default AppLayout;

