import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, Lock, Eye, EyeOff, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { loginSchema } from '../../lib/validators';
import type { LoginInput } from '../../lib/validators';
import { useStore } from '../../store';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Tooltip } from '../ui/Tooltip';
import { Dialog } from '../ui/Dialog';
import { Avatar } from '../ui/Avatar';
import { useGoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';

interface LoginFormProps {
  onSuccess: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSuccess }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  
  const [googleChooserOpen, setGoogleChooserOpen] = useState(false);
  
  const login = useStore((state) => state.login);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false
    }
  });

  // Google OAuth Login Hook
  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      try {
        const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
        });
        const profile = await res.json();
        
        login(profile.email, profile.name);
        if (profile.picture) {
          useStore.getState().updateProfile({ avatar: profile.picture });
        }
        
        toast.success('Successfully signed in with Google', {
          description: `Logged in as ${profile.email}`
        });
        onSuccess();
      } catch (err) {
        console.error(err);
        toast.error('Failed to retrieve profile details from Google API');
      } finally {
        setLoading(false);
      }
    },
    onError: (err) => {
      console.error('Google Sign In failed:', err);
      toast.error('Google authorization failed');
    }
  });

  const handleGoogleClick = () => {
    const isGoogleConfigured =
      !!import.meta.env.VITE_GOOGLE_CLIENT_ID &&
      import.meta.env.VITE_GOOGLE_CLIENT_ID !== 'YOUR_GOOGLE_CLIENT_ID_HERE' &&
      !import.meta.env.VITE_GOOGLE_CLIENT_ID.startsWith('333333333333-mockclientid') &&
      import.meta.env.VITE_GOOGLE_CLIENT_ID.includes('.apps.googleusercontent.com');

    if (isGoogleConfigured) {
      googleLogin();
    } else {
      setGoogleChooserOpen(true);
    }
  };

  const mockGoogleAccounts = [
    { name: 'Aathies K', email: 'aathies.k@gmail.com', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Aathies' },
    { name: 'Sarah Connor', email: 'sarah.c@gmail.com', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Sarah' },
    { name: 'John Connor', email: 'john.c@gmail.com', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=John' }
  ];

  const handleSelectMockAccount = (acc: typeof mockGoogleAccounts[0]) => {
    setLoading(true);
    setGoogleChooserOpen(false);
    setTimeout(() => {
      login(acc.email, acc.name);
      useStore.getState().updateProfile({ avatar: acc.avatar });
      toast.success('Successfully signed in with Google', {
        description: `Logged in as ${acc.email}`
      });
      setLoading(false);
      onSuccess();
    }, 1000);
  };

  const onSubmit = async (data: LoginInput) => {
    setLoading(true);
    // Simulate API authorization round-trip
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    login(data.email);
    toast.success('Successfully authenticated', {
      description: `Welcome back, ${data.email.split('@')[0]}!`
    });
    setLoading(false);
    onSuccess();
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail || !resetEmail.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }
    setResetLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    toast.success('Password recovery link dispatched', {
      description: `Check your inbox at ${resetEmail}`
    });
    setResetLoading(false);
    setForgotPasswordOpen(false);
    setResetEmail('');
  };

  return (
    <div className="w-full max-w-sm flex flex-col gap-6">
      <div className="flex flex-col gap-2 text-center">
        <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100 select-none">
          Sign In
        </h2>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {/* Email Input */}
        <Input
          {...register('email')}
          type="email"
          label="Email Address"
          placeholder="name@company.com"
          error={errors.email?.message}
          icon={<Mail className="h-4 w-4" />}
          autoComplete="email"
        />

        {/* Password Input */}
        <Input
          {...register('password')}
          type={showPassword ? 'text' : 'password'}
          label="Password"
          placeholder="••••••••"
          error={errors.password?.message}
          icon={<Lock className="h-4 w-4" />}
          autoComplete="current-password"
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 outline-none cursor-pointer"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
        />

        {/* Bottom controls */}
        <div className="flex items-center justify-between mt-1 text-xs">
          <label className="flex items-center gap-2 text-slate-500 dark:text-slate-400 cursor-pointer select-none font-medium">
            <input
              type="checkbox"
              {...register('rememberMe')}
              className="rounded border-slate-350 text-primary focus:ring-primary accent-primary h-4.5 w-4.5 cursor-pointer"
            />
            Remember me
          </label>
          <button
            type="button"
            onClick={() => setForgotPasswordOpen(true)}
            className="font-semibold text-primary hover:text-primary/80 transition-colors cursor-pointer"
          >
            Forgot password?
          </button>
        </div>

        {/* Submit */}
        <Button type="submit" className="w-full mt-2" loading={loading}>
          Sign In with Email
        </Button>
      </form>

      {/* Separator */}
      <div className="relative flex py-2 items-center select-none">
        <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
        <span className="flex-shrink mx-4 text-xs text-slate-400 font-semibold tracking-wider uppercase">Or</span>
        <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
      </div>

      {/* Social Google Trigger */}
      <Tooltip content="Sign in quickly using Google" position="bottom">
        <div className="w-full">
          <Button
            type="button"
            variant="outline"
            className="w-full gap-2 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-850 dark:border-slate-800"
            onClick={handleGoogleClick}
            loading={loading && !googleChooserOpen}
          >
            {/* Simple Google SVG Icon */}
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.69c-.29 1.5-.1.3-3.1 3.51l3.18 2.47c1.86-1.71 2.97-4.23 2.97-7.83z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.97-1.08 7.96-2.92l-3.18-2.47c-.88.6-2 .97-3.18.97-3.66 0-6.76-2.47-7.87-5.8l-3.3 2.56C4.46 20.43 7.91 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M4.13 13.78A7.16 7.16 0 0 1 3.75 12c0-.62.11-1.22.38-1.78L.83 7.66C0 9.4 0 11.2 0 12c0 2.24.6 4.3 1.63 6.13l3.3-2.56z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.43-3.43C17.96 1.19 15.24 0 12 0 7.91 0 4.46 3.57 2.47 7.66l3.3 2.56c1.11-3.33 4.21-5.8 7.87-5.8z"
              />
            </svg>
            Continue with Google
          </Button>
        </div>
      </Tooltip>

      {/* Forgot Password Dialog */}
      <Dialog
        isOpen={forgotPasswordOpen}
        onClose={() => setForgotPasswordOpen(false)}
        title="Forgot Password"
        description="Provide your registered email address to recover your account credentials."
        size="sm"
      >
        <form onSubmit={handleForgotPasswordSubmit} className="flex flex-col gap-4 mt-2">
          <Input
            value={resetEmail}
            onChange={(e) => setResetEmail(e.target.value)}
            type="email"
            label="Email Address"
            placeholder="name@company.com"
            icon={<Mail className="h-4 w-4" />}
          />
          <div className="flex gap-3 justify-end mt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setForgotPasswordOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={resetLoading}>
              Send Link
            </Button>
          </div>
        </form>
      </Dialog>
      {/* Dialog: Google Account Chooser */}
      <Dialog
        isOpen={googleChooserOpen}
        onClose={() => setGoogleChooserOpen(false)}
        title="Sign in with Google"
        description="Choose a Google Account to authorize login access to PulseCRM."
        size="sm"
      >
        <div className="flex flex-col gap-2.5 mt-4 divide-y divide-slate-100 dark:divide-slate-850">
          {mockGoogleAccounts.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => handleSelectMockAccount(acc)}
              className="flex items-center gap-3.5 w-full py-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-850 rounded-xl transition-colors cursor-pointer select-none px-2"
            >
              <Avatar src={acc.avatar} name={acc.name} size="md" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{acc.name}</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">{acc.email}</p>
              </div>
            </button>
          ))}
        </div>
      </Dialog>
    </div>
  );
};
