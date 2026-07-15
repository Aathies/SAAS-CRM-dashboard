import React, { useState } from 'react';
import { User, Shield, Bell, Check, ShieldAlert } from 'lucide-react';
import { useStore } from '../store';
import { ProfileForm } from '../components/forms/ProfileForm';
import { SecurityForm } from '../components/forms/SecurityForm';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Switch } from '../components/ui/Switch';
import { Button } from '../components/ui/Button';
import { toast } from 'sonner';

export const Settings: React.FC = () => {
  const settings = useStore((state) => state.settings);
  const updateSettings = useStore((state) => state.updateSettings);
  const activeSessions = useStore((state) => state.activeSessions);
  const revokeSession = useStore((state) => state.revokeSession);

  const [activeTab, setActiveTab] = useState<'profile' | 'accent' | 'notifications' | 'security'>('profile');

  // Accent Colors Mapping
  const accentColors = [
    { name: 'indigo', hex: '#4F46E5', label: 'Indigo (Default)' },
    { name: 'violet', hex: '#8B5CF6', label: 'Violet' },
    { name: 'blue', hex: '#3B82F6', label: 'Blue' },
    { name: 'emerald', hex: '#10B981', label: 'Emerald' },
    { name: 'amber', hex: '#F59E0B', label: 'Amber' }
  ];

  const colorHslMap: Record<string, string> = {
    indigo: '243.4 75.4% 58.6%',
    violet: '262.1 95.5% 62.2%',
    blue: '217.2 91.2% 59.8%',
    emerald: '161.4 93.5% 30.4%',
    amber: '37.7 92.1% 50.2%',
  };

  const handleAccentChange = (colorName: string) => {
    updateSettings({ accentColor: colorName });
    const hslVal = colorHslMap[colorName];
    if (hslVal) {
      document.documentElement.style.setProperty('--primary', hslVal);
      toast.success(`Accent color updated to ${colorName}`);
    }
  };

  const handleNotificationChange = (
    type: 'email' | 'push',
    category: 'marketing' | 'security' | 'updates',
    val: boolean
  ) => {
    if (type === 'email') {
      updateSettings({
        emailNotifications: {
          ...settings.emailNotifications,
          [category]: val
        }
      });
    } else {
      updateSettings({
        pushNotifications: {
          ...settings.pushNotifications,
          [category]: val
        }
      });
    }
    toast.success('Notification preferences updated');
  };

  const handleRevokeSession = (id: string) => {
    revokeSession(id);
    toast.success('Session revoked successfully');
  };

  return (
    <div className="flex flex-col gap-6 p-6 pb-20 sm:pb-6 text-left select-none bg-slate-50">
      {/* Top Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-800 font-heading">Settings</h2>
        <p className="text-sm text-slate-400 mt-0.5 font-sans">Configure system appearances, user alerts, credentials, and devices.</p>
      </div>

      {/* Tab bar Navigation */}
      <div className="flex border-b border-slate-200 gap-6">
        {[
          { id: 'profile', label: 'Profile', icon: <User className="h-4.5 w-4.5" /> },
          { id: 'accent', label: 'Color Accent', icon: <Shield className="h-4.5 w-4.5 text-indigo-500" /> },
          { id: 'notifications', label: 'Notifications', icon: <Bell className="h-4.5 w-4.5" /> },
          { id: 'security', label: 'Security & Auth', icon: <Shield className="h-4.5 w-4.5" /> }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 py-3 px-1 border-b-2 font-semibold text-sm cursor-pointer whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? 'border-indigo-600 text-indigo-600 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-650'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Render Slices */}
      <div className="max-w-3xl">
        {activeTab === 'profile' && (
          <Card>
            <CardHeader>
              <CardTitle>Profile Details</CardTitle>
              <CardDescription>Update your personal information and contact settings.</CardDescription>
            </CardHeader>
            <CardContent>
              <ProfileForm />
            </CardContent>
          </Card>
        )}

        {activeTab === 'accent' && (
          <Card className="space-y-6">
            <CardHeader>
              <CardTitle>Color Personalization</CardTitle>
              <CardDescription>Tailor dashboard brand accent variables.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Accent Color picker */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Accent brand Color</h4>
                <div className="flex flex-wrap gap-3">
                  {accentColors.map((color) => {
                    const isSelected = settings.accentColor === color.name;
                    return (
                      <button
                        key={color.name}
                        onClick={() => handleAccentChange(color.name)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                          isSelected
                            ? 'border-indigo-500 bg-indigo-50/20 text-indigo-750'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full shrink-0 border border-black/10"
                          style={{ backgroundColor: color.hex }}
                        />
                        <span>{color.label}</span>
                        {isSelected && <Check className="h-3.5 w-3.5 text-indigo-600 ml-1 shrink-0 animate-pulse" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === 'notifications' && (
          <Card>
            <CardHeader>
              <CardTitle>Notifications Settings</CardTitle>
              <CardDescription>Select what communications channels you want active.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Email notifications */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Email Channels</h4>
                <div className="divide-y divide-slate-100">
                  <div className="flex items-center justify-between py-3">
                    <div className="space-y-0.5 text-left pr-4">
                      <p className="text-xs font-bold text-slate-700">Security Alerts</p>
                      <p className="text-[10px] text-slate-400">Notifications regarding new devices sign-ins and key rotations.</p>
                    </div>
                    <Switch
                      checked={settings.emailNotifications.security}
                      onChange={(val) => handleNotificationChange('email', 'security', val)}
                    />
                  </div>

                  <div className="flex items-center justify-between py-3">
                    <div className="space-y-0.5 text-left pr-4">
                      <p className="text-xs font-bold text-slate-700">Product Updates</p>
                      <p className="text-[10px] text-slate-400">Announcements regarding new features, bug fixes, and SDK integrations.</p>
                    </div>
                    <Switch
                      checked={settings.emailNotifications.updates}
                      onChange={(val) => handleNotificationChange('email', 'updates', val)}
                    />
                  </div>

                  <div className="flex items-center justify-between py-3">
                    <div className="space-y-0.5 text-left pr-4">
                      <p className="text-xs font-bold text-slate-700">Marketing & Newsletters</p>
                      <p className="text-[10px] text-slate-400">Monthly digests of workflow improvements and metrics analyses.</p>
                    </div>
                    <Switch
                      checked={settings.emailNotifications.marketing}
                      onChange={(val) => handleNotificationChange('email', 'marketing', val)}
                    />
                  </div>
                </div>
              </div>

              <div className="h-px bg-slate-100" />

              {/* Push Notifications */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Browser Push alerts</h4>
                <div className="divide-y divide-slate-100">
                  <div className="flex items-center justify-between py-3">
                    <div className="space-y-0.5 text-left pr-4">
                      <p className="text-xs font-bold text-slate-700">Security Alerts</p>
                      <p className="text-[10px] text-slate-400">Direct browser notifications regarding session activity warnings.</p>
                    </div>
                    <Switch
                      checked={settings.pushNotifications.security}
                      onChange={(val) => handleNotificationChange('push', 'security', val)}
                    />
                  </div>

                  <div className="flex items-center justify-between py-3">
                    <div className="space-y-0.5 text-left pr-4">
                      <p className="text-xs font-bold text-slate-700">Product Updates</p>
                      <p className="text-[10px] text-slate-400">Desktop popups for core platform additions.</p>
                    </div>
                    <Switch
                      checked={settings.pushNotifications.updates}
                      onChange={(val) => handleNotificationChange('push', 'updates', val)}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === 'security' && (
          <div className="space-y-6">
            {/* Change password */}
            <Card>
              <CardHeader>
                <CardTitle>Security Credentials</CardTitle>
                <CardDescription>Alter your current access password.</CardDescription>
              </CardHeader>
              <CardContent>
                <SecurityForm />
              </CardContent>
            </Card>

            {/* Active Sessions */}
            <Card>
              <CardHeader>
                <CardTitle>Active login sessions</CardTitle>
                <CardDescription>Track devices that currently hold access authorization tokens.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="divide-y divide-slate-100">
                  {activeSessions.length === 0 ? (
                    <div className="py-4 text-center text-slate-400 font-sans">
                      No active sessions logged.
                    </div>
                  ) : (
                    activeSessions.map((session) => (
                      <div key={session.id} className="flex justify-between items-center py-4 text-xs text-left">
                        <div className="flex gap-3 items-center">
                          <div className="h-8 w-8 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                            <ShieldAlert className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">{session.device}</p>
                            <span className="text-[10px] text-slate-400 tracking-wide font-medium">{session.ip} &bull; {session.lastActive}</span>
                          </div>
                        </div>
                        {session.lastActive !== 'Active Now' && (
                          <Button
                            variant="ghost"
                            className="h-8 text-[10px] text-rose-500 hover:bg-rose-50 font-bold border border-transparent rounded-lg cursor-pointer"
                            onClick={() => handleRevokeSession(session.id)}
                          >
                            Sign out
                          </Button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default Settings;
