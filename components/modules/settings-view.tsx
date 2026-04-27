'use client';

import { Save, AlertCircle, ToggleLeft as Toggle2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

export function SettingsView() {
  const [settings, setSettings] = useState({
    hotelName: 'SIP & Dine Hotel',
    email: 'admin@sipdine.com',
    phone: '+1-555-0100',
    address: '123 Main Street, City, State 12345',
    checkInTime: '14:00',
    checkOutTime: '11:00',
    currency: 'USD',
    timezone: 'America/New_York',
    enablePOS: true,
    enableInventory: true,
    enableReporting: true,
    emailNotifications: true,
    smsAlerts: false,
    backupDaily: true,
  });

  const handleToggle = (key: string) => {
    setSettings(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleInputChange = (key: string, value: string) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Settings & Configuration</h2>
        <p className="text-muted-foreground">Configure system settings and preferences</p>
      </div>

      {/* Alert */}
      <Card className="p-4 bg-blue-500/10 border border-blue-500/30 mb-8 flex items-start gap-3">
        <AlertCircle className="text-blue-400 flex-shrink-0 mt-1" size={20} />
        <div>
          <p className="text-sm font-semibold text-blue-400">Configuration Notice</p>
          <p className="text-sm text-blue-300">Changes to core settings will apply immediately to all users.</p>
        </div>
      </Card>

      <div className="space-y-8">
        {/* General Settings */}
        <Card className="p-6 bg-card border-border">
          <h3 className="text-lg font-semibold text-foreground mb-6">General Settings</h3>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Hotel Name</label>
                <input
                  type="text"
                  value={settings.hotelName}
                  onChange={(e) => handleInputChange('hotelName', e.target.value)}
                  className="w-full px-4 py-2 bg-border border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Email</label>
                <input
                  type="email"
                  value={settings.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="w-full px-4 py-2 bg-border border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Phone</label>
                <input
                  type="tel"
                  value={settings.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className="w-full px-4 py-2 bg-border border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Address</label>
                <input
                  type="text"
                  value={settings.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  className="w-full px-4 py-2 bg-border border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Currency</label>
                <select
                  value={settings.currency}
                  onChange={(e) => handleInputChange('currency', e.target.value)}
                  className="w-full px-4 py-2 bg-border border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option>USD</option>
                  <option>EUR</option>
                  <option>GBP</option>
                  <option>INR</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Timezone</label>
                <select
                  value={settings.timezone}
                  onChange={(e) => handleInputChange('timezone', e.target.value)}
                  className="w-full px-4 py-2 bg-border border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option>America/New_York</option>
                  <option>America/Chicago</option>
                  <option>America/Denver</option>
                  <option>America/Los_Angeles</option>
                </select>
              </div>
            </div>
          </div>
        </Card>

        {/* Hotel Operations */}
        <Card className="p-6 bg-card border-border">
          <h3 className="text-lg font-semibold text-foreground mb-6">Hotel Operations</h3>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Check-in Time</label>
                <input
                  type="time"
                  value={settings.checkInTime}
                  onChange={(e) => handleInputChange('checkInTime', e.target.value)}
                  className="w-full px-4 py-2 bg-border border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Check-out Time</label>
                <input
                  type="time"
                  value={settings.checkOutTime}
                  onChange={(e) => handleInputChange('checkOutTime', e.target.value)}
                  className="w-full px-4 py-2 bg-border border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Module Settings */}
        <Card className="p-6 bg-card border-border">
          <h3 className="text-lg font-semibold text-foreground mb-6">Module Settings</h3>
          <div className="space-y-4">
            {[
              { key: 'enablePOS', label: 'Restaurant & POS Module', description: 'Enable restaurant and point of sale operations' },
              { key: 'enableInventory', label: 'Inventory Management', description: 'Enable inventory tracking and stock management' },
              { key: 'enableReporting', label: 'Reports & Analytics', description: 'Enable advanced reporting and analytics features' },
            ].map((module) => (
              <div key={module.key} className="flex items-center justify-between p-3 bg-border rounded-lg">
                <div>
                  <p className="font-medium text-foreground">{module.label}</p>
                  <p className="text-xs text-muted-foreground">{module.description}</p>
                </div>
                <button
                  onClick={() => handleToggle(module.key)}
                  className={`p-2 rounded-lg transition-colors ${
                    settings[module.key as keyof typeof settings]
                      ? 'bg-emerald-500/20'
                      : 'bg-gray-500/20'
                  }`}
                >
                  <Toggle2
                    size={20}
                    className={settings[module.key as keyof typeof settings] ? 'text-emerald-400' : 'text-gray-400'}
                  />
                </button>
              </div>
            ))}
          </div>
        </Card>

        {/* Notifications */}
        <Card className="p-6 bg-card border-border">
          <h3 className="text-lg font-semibold text-foreground mb-6">Notifications</h3>
          <div className="space-y-4">
            {[
              { key: 'emailNotifications', label: 'Email Notifications', description: 'Receive email alerts for important events' },
              { key: 'smsAlerts', label: 'SMS Alerts', description: 'Receive SMS notifications for critical alerts' },
              { key: 'backupDaily', label: 'Daily Backups', description: 'Automatically backup system data daily' },
            ].map((notif) => (
              <div key={notif.key} className="flex items-center justify-between p-3 bg-border rounded-lg">
                <div>
                  <p className="font-medium text-foreground">{notif.label}</p>
                  <p className="text-xs text-muted-foreground">{notif.description}</p>
                </div>
                <button
                  onClick={() => handleToggle(notif.key)}
                  className={`p-2 rounded-lg transition-colors ${
                    settings[notif.key as keyof typeof settings]
                      ? 'bg-blue-500/20'
                      : 'bg-gray-500/20'
                  }`}
                >
                  <Toggle2
                    size={20}
                    className={settings[notif.key as keyof typeof settings] ? 'text-blue-400' : 'text-gray-400'}
                  />
                </button>
              </div>
            ))}
          </div>
        </Card>

        {/* Save Button */}
        <div className="flex gap-2">
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
            <Save size={18} />
            Save Changes
          </Button>
          <Button className="bg-border hover:bg-border/80 text-foreground">
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}
