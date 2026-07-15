import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { User, Mail, Phone, Camera, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { profileSchema } from '../../lib/validators';
import type { ProfileInput } from '../../lib/validators';
import { useStore } from '../../store';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

export const ProfileForm: React.FC = () => {
  const storeUser = useStore((state) => state.user);
  const updateProfile = useStore((state) => state.updateProfile);

  const [avatarPreview, setAvatarPreview] = useState<string>('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty }
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: ''
    }
  });

  // Populate data when loaded from Zustand
  useEffect(() => {
    if (storeUser) {
      reset({
        name: storeUser.name,
        email: storeUser.email,
        phone: storeUser.phone || ''
      });
      setAvatarPreview(storeUser.avatar || '');
    }
  }, [storeUser, reset]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = (data: ProfileInput) => {
    updateProfile({
      ...data,
      avatar: avatarPreview
    });
    toast.success('Profile saved successfully', {
      description: 'Your changes have been updated.'
    });
    // Re-synchronize values to make form clean again
    reset({
      name: data.name,
      email: data.email,
      phone: data.phone
    });
  };

  const handleReset = () => {
    if (storeUser) {
      reset({
        name: storeUser.name,
        email: storeUser.email,
        phone: storeUser.phone || ''
      });
      setAvatarPreview(storeUser.avatar || '');
      toast.info('Form reverted', {
        description: 'Changes have been reset to your last saved state.'
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-lg text-left">
      {/* Avatar Preview Section */}
      <div className="flex flex-col sm:flex-row items-center gap-5 pb-2">
        <div className="relative group select-none">
          <div className="h-20 w-20 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 overflow-hidden flex items-center justify-center bg-slate-50 dark:bg-slate-900 group-hover:border-primary transition-colors">
            {avatarPreview ? (
              <img src={avatarPreview} alt="Avatar Preview" className="h-full w-full object-cover" />
            ) : (
              <User className="h-8 w-8 text-slate-400" />
            )}
          </div>
          <label className="absolute -bottom-1.5 -right-1.5 h-7 w-7 rounded-xl bg-primary text-white flex items-center justify-center cursor-pointer shadow-lg shadow-indigo-500/20 border border-white dark:border-slate-900 hover:scale-105 active:scale-95 transition-transform duration-100">
            <Camera className="h-3.5 w-3.5" />
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </label>
        </div>
        <div className="text-center sm:text-left">
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Profile Photo</h4>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-[240px]">
            Upload a PNG/JPG. Max file size: 2MB. Preview only.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Name */}
        <Input
          {...register('name')}
          label="Full Name"
          placeholder="Jane Doe"
          error={errors.name?.message}
          icon={<User className="h-4 w-4" />}
        />

        {/* Email */}
        <Input
          {...register('email')}
          type="email"
          label="Email Address"
          placeholder="name@company.com"
          error={errors.email?.message}
          icon={<Mail className="h-4 w-4" />}
        />

        {/* Phone */}
        <Input
          {...register('phone')}
          type="tel"
          label="Phone Number"
          placeholder="+1 (555) 123-4567"
          error={errors.phone?.message}
          icon={<Phone className="h-4 w-4" />}
        />
      </div>

      {/* Buttons */}
      <div className="flex gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={handleReset}
          className="gap-2"
          disabled={!isDirty && avatarPreview === storeUser?.avatar}
        >
          <RotateCcw className="h-4 w-4" />
          Reset Changes
        </Button>
        <Button
          type="submit"
          className="px-6"
          disabled={!isDirty && avatarPreview === storeUser?.avatar}
        >
          Save Details
        </Button>
      </div>
    </form>
  );
};
