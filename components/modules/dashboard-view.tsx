'use client';

import { Users, DoorOpen, UtensilsCrossed, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/card';

export function DashboardView() {
  const stats = [
    {
      title: 'Active Guests',
      value: '24',
      change: '+2 today',
      icon: Users,
      color: 'from-primary to-accent',
    },
    {
      title: 'Rooms Occupied',
      value: '18/32',
      change: '56% occupancy',
      icon: DoorOpen,
      color: 'from-accent to-cyan-400',
    },
    {
      title: 'Today\'s Revenue',
      value: '$4,250',
      change: '+12% vs yesterday',
      icon: TrendingUp,
      color: 'from-emerald-500 to-teal-500',
    },
    {
      title: 'POS Orders',
      value: '42',
      change: '8 pending',
      icon: UtensilsCrossed,
      color: 'from-amber-500 to-orange-500',
    },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Dashboard</h2>
        <p className="text-muted-foreground">Welcome back! Here's what's happening in your hotel today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="p-6 bg-card border-border">
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">{stat.title}</h3>
              <p className="text-2xl font-bold text-foreground mb-2">{stat.value}</p>
              <p className="text-xs text-primary">{stat.change}</p>
            </Card>
          );
        })}
      </div>

      {/* Charts and Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Revenue Chart */}
        <Card className="p-6 bg-card border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Revenue Trend</h3>
          <div className="h-64 bg-border rounded-lg flex items-center justify-center">
            <p className="text-muted-foreground">Chart placeholder - Daily revenue data</p>
          </div>
        </Card>

        {/* Occupancy Chart */}
        <Card className="p-6 bg-card border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Room Occupancy</h3>
          <div className="h-64 bg-border rounded-lg flex items-center justify-center">
            <p className="text-muted-foreground">Chart placeholder - Room status data</p>
          </div>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Bookings */}
        <Card className="p-6 bg-card border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Recent Bookings</h3>
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-border rounded-lg">
                <div>
                  <p className="text-sm font-medium text-foreground">Guest #{i + 1001}</p>
                  <p className="text-xs text-muted-foreground">Room 201 • Check-in today</p>
                </div>
                <span className="text-xs font-semibold text-primary">$180</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Pending Orders */}
        <Card className="p-6 bg-card border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Pending Orders</h3>
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-border rounded-lg">
                <div>
                  <p className="text-sm font-medium text-foreground">Order #{i + 5001}</p>
                  <p className="text-xs text-muted-foreground">Table {i + 1} • {5 + i} mins ago</p>
                </div>
                <span className="text-xs px-2 py-1 bg-amber-500/20 text-amber-400 rounded">Pending</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
