import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, User, FileText, Settings, LayoutDashboard, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../../store';
import { cn } from '../../lib/utils';
import { Button } from '../ui/Button';

export const CommandPalette: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const customers = useStore((state) => state.customers);
  const orders = useStore((state) => state.orders);

  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Keyboard shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Autofocus input
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  interface SearchItem {
    type: string;
    title: string;
    subtitle?: string;
    icon: React.ReactNode;
    path: string;
  }

  // Setup items to search
  const navigationItems: SearchItem[] = [
    { type: 'page', title: 'Go to Dashboard', icon: <LayoutDashboard className="h-4 w-4" />, path: '/dashboard' },
    { type: 'page', title: 'Go to Customers', icon: <User className="h-4 w-4" />, path: '/customers' },
    { type: 'page', title: 'Go to Orders', icon: <FileText className="h-4 w-4" />, path: '/orders' },
    { type: 'page', title: 'Go to Settings', icon: <Settings className="h-4 w-4" />, path: '/settings' }
  ];

  const searchItems: SearchItem[] = [
    ...navigationItems,
    ...customers.map((c) => ({
      type: 'customer',
      title: `${c.name} (${c.company})`,
      subtitle: c.email,
      icon: <User className="h-4 w-4 text-indigo-500" />,
      path: `/customers?id=${c.id}`
    })),
    ...orders.map((o) => ({
      type: 'order',
      title: `Order ${o.id} - ${o.customerName}`,
      subtitle: `$${o.amount.toLocaleString()} - ${o.status}`,
      icon: <FileText className="h-4 w-4 text-emerald-500" />,
      path: `/orders?id=${o.id}`
    }))
  ];

  // Filtering
  const filtered = searchItems.filter((item) => {
    const term = query.toLowerCase().trim();
    if (!term) return item.type === 'page'; // show pages by default
    return (
      item.title.toLowerCase().includes(term) ||
      (item.subtitle && item.subtitle.toLowerCase().includes(term))
    );
  });

  // Handle arrows and Enter keys
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        setIsOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % filtered.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filtered[selectedIndex]) {
          triggerAction(filtered[selectedIndex].path);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filtered, selectedIndex]);

  // Adjust scroll position for active item
  useEffect(() => {
    const listElement = listRef.current;
    if (listElement) {
      const activeElement = listElement.querySelector('[data-active="true"]');
      if (activeElement) {
        activeElement.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  const triggerAction = (path: string) => {
    navigate(path);
    setIsOpen(false);
  };

  return (
    <>
      {/* Search Bar Placeholder Trigger */}
      <div
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 px-3 py-2 w-48 md:w-64 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl cursor-pointer select-none transition-all duration-150"
      >
        <Search className="h-4 w-4 shrink-0" />
        <span className="text-xs font-medium mr-auto">Search...</span>
        <kbd className="hidden sm:inline-flex h-5 select-none items-center gap-0.5 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-1.5 font-mono text-[9px] font-medium text-slate-400">
          <span>Ctrl</span>K
        </kbd>
      </div>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-slate-950/40 dark:bg-slate-950/60 backdrop-blur-sm"
            />

            {/* Panel */}
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="relative z-50 w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
            >
              {/* Input */}
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 dark:border-slate-800">
                <Search className="h-5 w-5 text-slate-400 shrink-0" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSelectedIndex(0);
                  }}
                  placeholder="Type a command, customer or order ID..."
                  className="w-full text-sm bg-transparent outline-none text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600"
                />
                <Button
                  variant="ghost"
                  className="h-6 px-2 text-[10px] text-slate-400 dark:text-slate-500 border border-slate-100 dark:border-slate-800 rounded"
                  onClick={() => setIsOpen(false)}
                >
                  ESC
                </Button>
              </div>

              {/* Items List */}
              <div
                ref={listRef}
                className="max-h-[300px] overflow-y-auto p-2 flex flex-col gap-1"
              >
                {filtered.length === 0 ? (
                  <div className="py-8 text-center text-sm text-slate-400 dark:text-slate-500">
                    No matching results found.
                  </div>
                ) : (
                  filtered.map((item, index) => {
                    const isActive = index === selectedIndex;
                    return (
                      <div
                        key={item.path + '-' + index}
                        onClick={() => triggerAction(item.path)}
                        onMouseEnter={() => setSelectedIndex(index)}
                        data-active={isActive}
                        className={cn(
                          'flex items-center gap-3 px-3.5 py-2.5 rounded-xl cursor-pointer text-left transition-all duration-100',
                          isActive
                            ? 'bg-indigo-50 dark:bg-indigo-950/20 text-primary border-l-2 border-[hsl(var(--primary))] pl-2.5'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        )}
                      >
                        <div className={cn(
                          'h-7 w-7 rounded-lg border flex items-center justify-center shrink-0 bg-white dark:bg-slate-900 shadow-sm',
                          isActive ? 'border-indigo-200 dark:border-indigo-900' : 'border-slate-100 dark:border-slate-800'
                        )}>
                          {item.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold tracking-tight text-slate-800 dark:text-slate-200 truncate">
                            {item.title}
                          </p>
                          {item.subtitle && (
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 truncate block mt-0.5">
                              {item.subtitle}
                            </span>
                          )}
                        </div>
                        {isActive && (
                          <ArrowRight className="h-3.5 w-3.5 text-primary shrink-0 animate-pulse" />
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Footer */}
              <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/30 flex items-center justify-between text-[10px] text-slate-400">
                <span className="font-medium">Use arrow keys to navigate, enter to select</span>
                <span>Type to filter results</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
