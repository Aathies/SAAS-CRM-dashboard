import React from 'react';
import { useLocation } from 'react-router-dom';
import { Moon, Sun, Sparkles } from 'lucide-react';
import { CommandPalette } from './CommandPalette';
import { NotificationCenter } from './NotificationCenter';
import { useStore } from '../../store';

export const Topbar: React.FC = () => {
  const location = useLocation();
  const settings = useStore((state) => state.settings);
  const updateSettings = useStore((state) => state.updateSettings);

  const getPageTitle = () => {
    const path = location.pathname.substring(1);
    if (!path) return 'Dashboard';
    return path.charAt(0).toUpperCase() + path.slice(1);
  };

  const getBreadcrumbs = () => {
    const title = getPageTitle();
    return (
      <div className="flex items-center gap-1.5 text-sm font-medium text-slate-400 dark:text-slate-500 select-none">
        <span>PulseCRM</span>
        <span className="text-slate-300 dark:text-slate-700">/</span>
        <span className="font-bold text-slate-800 dark:text-slate-100">{title}</span>
      </div>
    );
  };

  const isDark = settings.theme === 'dark';

  const toggleTheme = () => {
    const next = isDark ? 'light' : 'dark';
    updateSettings({ theme: next });
    const html = window.document.documentElement;
    html.classList.remove('light', 'dark');
    document.body.classList.remove('light', 'dark');
    html.classList.add(next);
    document.body.classList.add(next);
  };

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 backdrop-blur-md sticky top-0 z-30 transition-colors duration-200">
      {/* Page Breadcrumbs */}
      <div className="flex items-center gap-2">
        {/* Mobile quick logo */}
        <div className="sm:hidden h-7 w-7 bg-primary text-white rounded-lg flex items-center justify-center mr-1">
          <Sparkles className="h-4 w-4" />
        </div>
        {getBreadcrumbs()}
      </div>

      {/* Global Controls */}
      <div className="flex items-center gap-3">
        {/* Command Search Palette */}
        <CommandPalette />

        {/* Theme Toggle — pill switch */}
        <button
          onClick={toggleTheme}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className={`
            relative flex items-center gap-1 h-9 w-[72px] rounded-full border transition-all duration-300 cursor-pointer select-none
            ${isDark
              ? 'bg-slate-800 border-slate-700 shadow-inner'
              : 'bg-slate-100 border-slate-200 shadow-inner'
            }
          `}
          aria-label="Toggle theme"
        >
          {/* Sun icon (left) */}
          <span className={`absolute left-2 transition-opacity duration-200 ${isDark ? 'opacity-30' : 'opacity-100'}`}>
            <Sun className="h-3.5 w-3.5 text-amber-500" />
          </span>
          {/* Moon icon (right) */}
          <span className={`absolute right-2 transition-opacity duration-200 ${isDark ? 'opacity-100' : 'opacity-30'}`}>
            <Moon className="h-3.5 w-3.5 text-indigo-400" />
          </span>
          {/* Sliding knob */}
          <span
            className={`
              absolute h-6 w-6 rounded-full shadow-md transition-all duration-300 flex items-center justify-center
              ${isDark
                ? 'left-[42px] bg-slate-900 border border-slate-700'
                : 'left-[4px] bg-white border border-slate-200'
              }
            `}
          >
            {isDark
              ? <Moon className="h-3 w-3 text-indigo-400" />
              : <Sun className="h-3 w-3 text-amber-500" />
            }
          </span>
        </button>

        {/* Notifications Center */}
        <NotificationCenter />
      </div>
    </header>
  );
};
