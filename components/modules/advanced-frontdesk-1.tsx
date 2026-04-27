'use client';

import { useState } from 'react';
import { ChevronRight, Calendar, Users, Key, User, BarChart3, DollarSign, Settings } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';

export function AdvancedFrontdesk() {
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null);

  const reservationFeatures = [
    { icon: Calendar, title: 'Create / Edit Reservations', desc: 'Create new bookings and modify existing reservations' },
    { icon: Calendar, title: 'Upcoming Edits', desc: 'Review and manage upcoming reservation modifications' },
    { icon: Calendar, title: 'Extend / Shorten Stay', desc: 'Adjust guest stay duration dynamically' },
    { icon: Users, title: 'Waitlist Management', desc: 'Manage booking waitlist and waiting guests' },
    { icon: Calendar, title: 'Multi-Room Reservations', desc: 'Handle group bookings across multiple rooms' },
    { icon: DollarSign, title: 'Rate Plans & Packages', desc: 'Manage room rates and package deals' },
    { icon: Settings, title: 'Seasonal Pricing', desc: 'Configure seasonal rate adjustments' },
    { icon: BarChart3, title: 'Dynamic Pricing', desc: 'Set dynamic pricing rules based on demand' },
    { icon: DollarSign, title: 'Promo Codes', desc: 'Create and manage promotional codes' },
    { icon: User, title: 'Guest Notes & Preferences', desc: 'Add notes and capture special requests' },
  ];

  const availabilityFeatures = [
    { icon: Calendar, title: 'Room Matrix View', desc: 'Daily, weekly, monthly availability grid' },
    { icon: BarChart3, title: 'Live Availability', desc: 'Real-time room availability sync' },
    { icon: Settings, title: 'Overbooking Controls', desc: 'Manage overbooking settings and limits' },
    { icon: Calendar, title: 'Room Blocking', desc: 'Block specific rooms from booking' },
    { icon: Settings, title: 'Maintenance Hold', desc: 'Mark rooms as out-of-order for maintenance' },
  ];

  const checkInOutFeatures = [
    { icon: Key, title: 'Express Check-in', desc: 'Quick check-in process for guests' },
    { icon: User, title: 'Digital Registration', desc: 'Digital guest registration card capture' },
    { icon: User, title: 'ID Capture', desc: 'Automated ID document capture and storage' },
    { icon: Key, title: 'Key Card Encoding', desc: 'Integrate with key card encoding systems' },
    { icon: Key, title: 'Express Checkout', desc: 'Quick checkout process for guests' },
    { icon: Calendar, title: 'Late Checkout', desc: 'Handle late checkout requests and charges' },
    { icon: DollarSign, title: 'Auto Invoice', desc: 'Automatic invoice generation on checkout' },
  ];

  const guestProfileFeatures = [
    { icon: User, title: 'Guest History', desc: 'Access complete guest stay history' },
    { icon: Settings, title: 'Stay Preferences', desc: 'Capture and store guest preferences' },
    { icon: BarChart3, title: 'Loyalty Status', desc: 'Track guest loyalty program status' },
    { icon: User, title: 'VIP Tagging', desc: 'Tag and identify VIP guests' },
    { icon: User, title: 'Blacklist/Watchlist', desc: 'Maintain guest watchlist and blacklist' },
    { icon: BarChart3, title: 'Visit Analytics', desc: 'Analytics on guest visit patterns' },
  ];

  const menuItems = [
    {
      title: 'Reservation Management',
      features: reservationFeatures,
    },
    {
      title: 'Availability & Inventory',
      features: availabilityFeatures,
    },
    {
      title: 'Check-in / Check-out',
      features: checkInOutFeatures,
    },
    {
      title: 'Guest Profiles (CRM)',
      features: guestProfileFeatures,
    },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Advanced Frontdesk</h2>
        <p className="text-muted-foreground">Comprehensive frontdesk management and guest services</p>
      </div>

      {/* Main Menu Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {menuItems.map((menu, idx) => (
          <Card
            key={idx}
            onClick={() => setExpandedMenu(expandedMenu === menu.title ? null : menu.title)}
            className="p-6 bg-card border-border hover:border-primary/50 cursor-pointer transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">{menu.title}</h3>
              <ChevronRight className={`w-5 h-5 text-primary transition-transform ${expandedMenu === menu.title ? 'rotate-90' : ''}`} />
            </div>

            {expandedMenu === menu.title && (
              <div className="space-y-3 mt-4 pt-4 border-t border-border/30">
                {menu.features.map((feature, fidx) => (
                  <button
                    key={fidx}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveModule(feature.title);
                    }}
                    className="w-full text-left p-3 bg-background border border-border/30 rounded-lg hover:border-primary/50 hover:bg-primary/5 transition-all"
                  >
                    <div className="flex items-start gap-3">
                      <feature.icon className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-foreground">{feature.title}</p>
                        <p className="text-xs text-muted-foreground">{feature.desc}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Feature Modal */}
      {activeModule && (
        <Modal
          isOpen={!!activeModule}
          onClose={() => setActiveModule(null)}
          title={activeModule}
          footer={
            <Button
              variant="outline"
              onClick={() => setActiveModule(null)}
            >
              Close
            </Button>
          }
        >
          <div className="space-y-6">
            {/* Sample Content for Different Features */}
            {activeModule === 'Create / Edit Reservations' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Guest Name</label>
                  <input type="text" placeholder="Full name" className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Check-in Date</label>
                    <input type="date" className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Check-out Date</label>
                    <input type="date" className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Room Type</label>
                  <select className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                    <option>Deluxe Room</option>
                    <option>Suite</option>
                    <option>Presidential Suite</option>
                  </select>
                </div>
              </div>
            )}

            {activeModule === 'Room Matrix View' && (
              <div className="space-y-4">
                <div className="p-4 bg-background border border-border rounded-lg">
                  <p className="text-sm font-medium text-foreground mb-3">Select View Period</p>
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1 bg-transparent">Daily</Button>
                    <Button variant="outline" className="flex-1 bg-transparent">Weekly</Button>
                    <Button className="flex-1 bg-primary text-primary-foreground">Monthly</Button>
                  </div>
                </div>
                <div className="p-4 bg-background border border-border rounded-lg">
                  <p className="text-xs text-muted-foreground mb-2">Room Availability Overview</p>
                  <div className="grid grid-cols-5 gap-2">
                    {[101, 102, 103, 104, 105].map((room) => (
                      <div key={room} className="p-3 bg-emerald-500/20 border border-emerald-500/30 rounded text-center">
                        <p className="text-xs font-semibold text-emerald-400">Room {room}</p>
                        <p className="text-xs text-muted-foreground">Available</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeModule === 'Express Check-in' && (
              <div className="space-y-4">
                <div className="p-4 bg-background border border-border rounded-lg">
                  <p className="text-sm font-medium text-foreground mb-3">Quick Check-in Process</p>
                  <div className="space-y-3">
                    <input type="text" placeholder="Guest Name / Booking ID" className="w-full px-3 py-2 bg-card border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
                    <input type="text" placeholder="Room Number" className="w-full px-3 py-2 bg-card border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
                    <Button className="w-full bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30">Complete Check-in</Button>
                  </div>
                </div>
              </div>
            )}

            {activeModule === 'Guest History' && (
              <div className="space-y-4">
                <div className="p-4 bg-background border border-border rounded-lg">
                  <p className="text-sm font-medium text-foreground mb-3">Sample Guest: John Smith</p>
                  <div className="space-y-2 text-sm">
                    <p><span className="text-muted-foreground">Total Stays:</span> <span className="text-foreground font-medium">12</span></p>
                    <p><span className="text-muted-foreground">Last Stay:</span> <span className="text-foreground font-medium">Jan 28 - Feb 2, 2024</span></p>
                    <p><span className="text-muted-foreground">Loyalty Status:</span> <span className="text-emerald-400 font-medium">Gold Member</span></p>
                    <p><span className="text-muted-foreground">Preferences:</span> <span className="text-foreground font-medium">High floor, King bed</span></p>
                  </div>
                </div>
              </div>
            )}

            {!['Create / Edit Reservations', 'Room Matrix View', 'Express Check-in', 'Guest History'].includes(activeModule) && (
              <div className="p-4 bg-background border border-border rounded-lg text-center">
                <p className="text-sm text-muted-foreground">{activeModule} - Feature coming soon</p>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
