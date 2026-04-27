'use client';

import {
  LayoutGrid,
  Users,
  DoorOpen,
  UtensilsCrossed,
  CreditCard,
  Package,
  UserCheck,
  BarChart3,
  Settings as SettingsIcon,
  Grid3x3,
  LogIn,
  UserRound,
  Calendar,
  Clock,
  Phone,
  Wine,
  ChefHat,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  activeModule: string;
  onModuleChange: (module: string) => void;
}

const modules = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'frontoffice', label: 'Front Office', icon: DoorOpen },
  { id: 'advancedfrontdesk', label: 'Advanced Frontdesk', icon: DoorOpen },
  { id: 'roommatrix', label: 'Room Matrix View', icon: Grid3x3 },
  { id: 'checkin', label: 'Check-In / Check-Out', icon: LogIn },
  { id: 'guestcrm', label: 'Guest CRM', icon: UserRound },
  { id: 'reservations', label: 'Reservations', icon: Calendar },
  { id: 'waitlist', label: 'Waitlist & Extensions', icon: Clock },
  { id: 'meetingrooms', label: 'Meeting Rooms', icon: Phone },
  { id: 'banquethalls', label: 'Banquet Halls', icon: Wine },
  { id: 'restaurant', label: 'Restaurant & POS', icon: UtensilsCrossed },
  { id: 'kitchendisplay', label: 'Kitchen Display', icon: ChefHat },
  { id: 'billing', label: 'Billing & Payments', icon: CreditCard },
  { id: 'inventory', label: 'Inventory', icon: Package },
  { id: 'employees', label: 'Employees', icon: UserCheck },
  { id: 'users', label: 'User Management', icon: Users },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
];

export function Sidebar({ activeModule, onModuleChange }: SidebarProps) {
  return (
    <aside className="w-64 border-r border-border bg-sidebar flex flex-col">
      {/* Logo Section */}
      <div className="h-16 border-b border-sidebar-border flex items-center px-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <span className="text-primary-foreground font-bold">S</span>
          </div>
          <span className="font-bold text-foreground text-sm">SIP & Dine</span>
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {modules.map((module) => {
          const Icon = module.icon;
          const isActive = activeModule === module.id;

          return (
            <button
              key={module.id}
              onClick={() => onModuleChange(module.id)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium',
                isActive
                  ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              )}
            >
              <Icon size={18} />
              <span>{module.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer Section */}
      <div className="border-t border-sidebar-border p-4">
        <div className="text-xs text-muted-foreground">
          <p className="font-semibold text-sidebar-foreground mb-1">Version 1.0</p>
          <p>Hotel Management System</p>
        </div>
      </div>
    </aside>
  );
}
