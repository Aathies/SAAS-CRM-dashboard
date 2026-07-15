import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  ShoppingCart, 
  Settings, 
  LogOut, 
  Sparkles,
  Target,
  DollarSign,
  Cpu,
  Award,
  MessageSquare
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '../../store';
import { cn } from '../../lib/utils';
import { Button } from '../ui/Button';

export const Sidebar: React.FC = () => {
  const logout = useStore((state) => state.logout);
  const user = useStore((state) => state.user);
  const navigate = useNavigate();

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard className="h-5 w-5" /> },
    { label: 'Customers', path: '/customers', icon: <Users className="h-5 w-5" /> },
    { label: 'Orders', path: '/orders', icon: <ShoppingCart className="h-5 w-5" /> },
    { label: 'Sales Pipeline', path: '/pipeline', icon: <Target className="h-5 w-5" /> },
    { label: 'Billing Hub', path: '/billing', icon: <DollarSign className="h-5 w-5" /> },
    { label: 'Automations', path: '/automations', icon: <Cpu className="h-5 w-5" /> },
    { label: 'Team Portal', path: '/team', icon: <Award className="h-5 w-5" /> },
    { label: 'Communication', path: '/communication', icon: <MessageSquare className="h-5 w-5" /> },
    { label: 'Settings', path: '/settings', icon: <Settings className="h-5 w-5" /> }
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden sm:flex flex-col w-64 h-screen sticky top-0 bg-white border-r border-slate-200 p-6 shrink-0">
        {/* Brand Logo */}
        <div className="flex items-center gap-2.5 mb-10 pl-2">
          <div className="h-9 w-9 bg-indigo-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <Sparkles className="h-5 w-5" />
          </div>
          <span className="font-heading font-extrabold text-xl text-slate-900 tracking-tight">
            Pulse<span className="text-indigo-600">CRM</span>
          </span>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 space-y-0.5">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  'relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all-custom select-none',
                  isActive
                    ? 'text-indigo-600'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.div
                      layoutId="active-indicator"
                      className="absolute inset-0 bg-indigo-50 border-l-4 border-indigo-600 rounded-xl"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10 shrink-0">{item.icon}</span>
                  <span className="relative z-10">{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User Card & Logout */}
        <div className="border-t border-slate-100 pt-6 mt-auto">
          {user && (
            <div className="flex items-center gap-3 mb-4 pl-1">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="h-9 w-9 rounded-xl border border-slate-200" />
              ) : (
                <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
                  {user.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1 text-left">
                <p className="text-xs font-bold text-slate-800 truncate">{user.name}</p>
                <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
              </div>
            </div>
          )}
          <Button
            variant="ghost"
            onClick={handleLogout}
            className="w-full justify-start text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl"
          >
            <LogOut className="h-5 w-5 mr-3 shrink-0" />
            <span>Sign Out</span>
          </Button>
        </div>
      </aside>

      {/* Mobile Bottom Navbar */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-lg border-t border-slate-200 p-2 flex justify-around items-center safe-bottom select-none">
        {navItems.slice(0, 5).map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                'relative flex flex-col items-center justify-center p-2 rounded-xl text-[10px] font-semibold tracking-wide transition-all-custom',
                isActive ? 'text-indigo-600 scale-105' : 'text-slate-400'
              )
            }
          >
            <span className="shrink-0 mb-1">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
};
