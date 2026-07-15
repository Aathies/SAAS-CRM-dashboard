import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LoginForm } from '../components/forms/LoginForm';
import { Sparkles, TrendingUp, Users, ShoppingCart, Star } from 'lucide-react';

export const Login: React.FC = () => {
  const navigate = useNavigate();

  const handleLoginSuccess = () => {
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen w-screen flex overflow-hidden bg-white select-none">

      {/* ─── LEFT PANEL — Hero / Brand (Hidden on Mobile) ─── */}
      <div className="hidden lg:flex flex-col justify-between w-[50%] relative overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-12">

        {/* Decorative background circles */}
        <div className="absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full bg-white/5 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full bg-purple-900/30 blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />

        {/* Dot grid overlay */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.07]"
          style={{
            backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
            backgroundSize: '28px 28px'
          }}
        />

        {/* Brand logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="h-11 w-11 bg-white/15 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/20 shadow-lg">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <span className="font-heading font-extrabold text-2xl text-white tracking-tight">
            Pulse<span className="text-violet-200">CRM</span>
          </span>
        </div>

        {/* Center headline */}
        <div className="relative z-10 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            <h1 className="text-4xl xl:text-5xl font-heading font-extrabold text-white leading-tight">
              Your intelligent<br />
              <span className="text-violet-200">sales command</span><br />
              center.
            </h1>
            <p className="mt-5 text-lg text-indigo-100/80 leading-relaxed max-w-sm">
              Manage customers, track orders, and uncover AI-powered insights — all in one elegant dashboard.
            </p>
          </motion.div>

          {/* Floating stat badges */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
            className="flex flex-wrap gap-3 mt-6"
          >
            {[
              { icon: <TrendingUp className="h-3.5 w-3.5" />, label: 'MRR up 24%' },
              { icon: <Users className="h-3.5 w-3.5" />, label: '20+ Enterprise Clients' },
              { icon: <ShoppingCart className="h-3.5 w-3.5" />, label: '50+ Active Orders' },
            ].map((badge) => (
              <div
                key={badge.label}
                className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 text-white text-xs font-semibold shadow-xs"
              >
                {badge.icon}
                {badge.label}
              </div>
            ))}
          </motion.div>
        </div>

        {/* Bottom testimonial */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="relative z-10 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-5 shadow-lg"
        >
          <div className="flex gap-0.5 mb-3">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
            ))}
          </div>
          <p className="text-sm text-white/90 leading-relaxed italic text-left">
            "PulseCRM transformed how our sales team operates. The AI insights alone saved us 10 hours a week."
          </p>
          <div className="flex items-center gap-3 mt-4">
            <div className="h-9 w-9 rounded-xl bg-white/25 border border-white/20 flex items-center justify-center text-white font-bold text-sm">
              SK
            </div>
            <div className="text-left">
              <p className="text-white text-xs font-bold font-heading">Sarah Kim</p>
              <p className="text-indigo-200 text-[11px] font-medium">VP of Sales, NovaTech</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ─── RIGHT PANEL — Login Form ─── */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 lg:p-16 bg-slate-50 relative overflow-hidden">

        {/* Subtle background decoration */}
        <div className="absolute top-0 right-0 h-64 w-64 rounded-full bg-indigo-500/5 blur-3xl opacity-60 pointer-events-none" />
        <div className="absolute bottom-0 left-0 h-48 w-48 rounded-full bg-violet-500/5 blur-2xl opacity-60 pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="w-full max-w-md relative z-10"
        >
          {/* Glassmorphism Card */}
          <div className="p-8 rounded-3xl bg-white/80 backdrop-blur-xl border border-slate-200 shadow-xl">
            {/* Mobile logo (only shown on small screens) */}
            <div className="lg:hidden flex items-center gap-2.5 mb-8">
              <div className="h-9 w-9 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <span className="font-heading font-extrabold text-xl text-slate-800 tracking-tight">
                Pulse<span className="text-indigo-600">CRM</span>
              </span>
            </div>

            {/* Heading block */}
            <div className="mb-8 text-left">
              <h2 className="text-3xl font-heading font-extrabold text-slate-900 tracking-tight leading-tight">
                Welcome back 👋
              </h2>
              <p className="mt-2 text-sm text-slate-500 leading-relaxed font-sans">
                Sign in to your workspace and pick up right where you left off.
              </p>
            </div>

            {/* The actual login form */}
            <LoginForm onSuccess={handleLoginSuccess} />
          </div>

          {/* Footer note */}
          <p className="text-center text-[10px] text-slate-500 mt-8">
            By signing in you agree to our{' '}
            <span className="text-indigo-600 cursor-pointer font-bold hover:underline">Terms of Service</span>
            {' '}and{' '}
            <span className="text-indigo-600 cursor-pointer font-bold hover:underline">Privacy Policy</span>.
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
