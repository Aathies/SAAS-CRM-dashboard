import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { securitySchema } from '../../lib/validators';
import type { SecurityInput } from '../../lib/validators';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

export const SecurityForm: React.FC = () => {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<SecurityInput>({
    resolver: zodResolver(securitySchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    }
  });

  const onSubmit = async (data: SecurityInput) => {
    setLoading(true);
    // Simulate server password update
    await new Promise((resolve) => setTimeout(resolve, 1500));
    toast.success('Security settings updated', {
      description: 'Your password has been changed successfully.'
    });
    reset();
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 max-w-lg text-left">
      {/* Current Password */}
      <Input
        {...register('currentPassword')}
        type={showCurrent ? 'text' : 'password'}
        label="Current Password"
        placeholder="••••••••"
        error={errors.currentPassword?.message}
        icon={<Lock className="h-4 w-4" />}
        rightElement={
          <button
            type="button"
            onClick={() => setShowCurrent(!showCurrent)}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 outline-none cursor-pointer"
          >
            {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        }
      />

      {/* New Password */}
      <Input
        {...register('newPassword')}
        type={showNew ? 'text' : 'password'}
        label="New Password"
        placeholder="••••••••"
        error={errors.newPassword?.message}
        icon={<Lock className="h-4 w-4" />}
        rightElement={
          <button
            type="button"
            onClick={() => setShowNew(!showNew)}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 outline-none cursor-pointer"
          >
            {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        }
      />

      {/* Confirm Password */}
      <Input
        {...register('confirmPassword')}
        type={showConfirm ? 'text' : 'password'}
        label="Confirm Password"
        placeholder="••••••••"
        error={errors.confirmPassword?.message}
        icon={<Lock className="h-4 w-4" />}
        rightElement={
          <button
            type="button"
            onClick={() => setShowConfirm(!showConfirm)}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 outline-none cursor-pointer"
          >
            {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        }
      />

      <Button type="submit" className="gap-2 px-6" loading={loading}>
        <ShieldCheck className="h-4 w-4" />
        Update Password
      </Button>
    </form>
  );
};
