import React from 'react';
import { useLocation } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { CommandPalette } from './CommandPalette';
import { NotificationCenter } from './NotificationCenter';

export const Topbar: React.FC = () => {
  const location = useLocation();

  const getPageTitle = () => {
    const path = location.pathname.substring(1);
    if (!path) return 'Dashboard';
    const map: Record<string, string> = {
      dashboard: 'Dashboard',
      customers: 'Customers',
      orders: 'Orders',
      pipeline: 'Sales Pipeline',
      billing: 'Billing Hub',
      automations: 'Automations',
      team: 'Team Portal',
      communication: 'Communication',
      settings: 'Settings',
    };
    return map[path] || path.charAt(0).toUpperCase() + path.slice(1);
  };

  const getBreadcrumbs = () => {
    const title = getPageTitle();
    return (
      <div className="flex items-center gap-1.5 text-sm font-medium text-slate-400 select-none">
        <span>PulseCRM</span>
        <span className="text-slate-300">/</span>
        <span className="font-bold text-slate-800">{title}</span>
      </div>
    );
  };

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white sticky top-0 z-30">
      {/* Page Breadcrumbs */}
      <div className="flex items-center gap-2">
        {/* Mobile quick logo */}
        <div className="sm:hidden h-7 w-7 bg-indigo-600 text-white rounded-lg flex items-center justify-center mr-1">
          <Sparkles className="h-4 w-4" />
        </div>
        {getBreadcrumbs()}
      </div>

      {/* Global Controls */}
      <div className="flex items-center gap-3">
        <CommandPalette />
        <NotificationCenter />
      </div>
    </header>
  );
};
