'use client';

import { useState } from 'react';
import { Mail, Phone, MapPin, Building2, Home, Heart, TrendingUp, FileText, Star, AlertTriangle, Download, Edit2, Trash2, Lock, Unlock, Save, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Modal } from '@/components/ui/modal';
import { VisitChart } from './guest-analytics-chart';
import { SpendingChart } from './guest-spending-chart';

interface Guest {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  avatar?: string;
  vip: boolean;
  blacklist: boolean;
  blacklistReason?: string;
  totalStays: number;
  totalSpend: number;
  lastStay: string;
  loyaltyTier: 'bronze' | 'silver' | 'gold' | 'platinum';
  preferredRoom?: string;
  specialRequests?: string[];
}

export function GuestProfileView({ guest }: { guest: Guest }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [isEditing, setIsEditing] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editedGuest, setEditedGuest] = useState<Partial<Guest>>(guest);
  const [isAddNoteOpen, setIsAddNoteOpen] = useState(false);
  const [newNote, setNewNote] = useState('');

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'history', label: 'Stay History', icon: Building2 },
    { id: 'preferences', label: 'Preferences', icon: Heart },
    { id: 'loyalty', label: 'Loyalty', icon: Star },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
    { id: 'notes', label: 'Notes', icon: FileText },
  ];

  const getLoyaltyColor = (tier: string) => {
    switch (tier) {
      case 'platinum': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'gold': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'silver': return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
      case 'bronze': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  // Sample stay history
  const stayHistory = [
    { id: 1, checkIn: '2026-02-08', checkOut: '2026-02-12', room: '502', roomType: 'Suite Deluxe', nights: 4, amount: 3200, status: 'Checked out' },
    { id: 2, checkIn: '2026-01-15', checkOut: '2026-01-18', room: '502', roomType: 'Suite Deluxe', nights: 3, amount: 2400, status: 'Checked out' },
    { id: 3, checkIn: '2025-12-20', checkOut: '2025-12-27', room: '502', roomType: 'Suite Deluxe', nights: 7, amount: 5600, status: 'Checked out' },
  ];

  // Sample loyalty points
  const loyaltyPoints = 85000;
  const pointsUntilNextTier = 15000;
  const nextTier = 'Diamond';

  // Sample preferences
  const preferences = {
    roomType: 'Suite Deluxe',
    floor: 'High floor',
    bedType: 'King bed',
    smoking: false,
    newspaper: true,
    earlyCheckIn: true,
    lateCheckout: true,
  };

  // Sample notes
  const notes = [
    { date: '2026-02-12', author: 'John Smith', text: 'Guest requested high-floor suite for next visit. VIP status upgraded to Platinum.' },
    { date: '2026-01-18', author: 'Sarah Johnson', text: 'Special request: hypoallergenic pillow. Guest satisfied with service.' },
    { date: '2025-12-27', author: 'Mike Davis', text: 'Long-term stay. Guest rented conference room twice. Very demanding but satisfied.' },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 max-h-[85vh] overflow-y-auto pr-6">
      {/* Profile Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-lg bg-blue-500 flex items-center justify-center text-white font-bold text-2xl">
            {guest.firstName.charAt(0)}{guest.lastName.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-2">
              <h2 className="text-2xl font-bold text-foreground">{guest.firstName} {guest.lastName}</h2>
              {guest.vip && <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />}
              {guest.blacklist && <AlertTriangle className="w-5 h-5 text-red-400" />}
            </div>
            <div className="space-y-1 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                {guest.email}
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                {guest.phone}
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                {guest.city}, {guest.country}
              </div>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => setIsEditModalOpen(true)}
            variant="outline"
            size="sm"
          >
            <Edit2 className="w-4 h-4" />
          </Button>
          {guest.blacklist ? (
            <Button variant="outline" size="sm" className="text-yellow-400 hover:text-yellow-500">
              <Unlock className="w-4 h-4 mr-1" />
              Unblock
            </Button>
          ) : (
            <Button variant="outline" size="sm" className="text-red-400 hover:text-red-500">
              <Lock className="w-4 h-4 mr-1" />
              Block
            </Button>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">Loyalty Tier</p>
          <p className={`text-lg font-bold ${getLoyaltyColor(guest.loyaltyTier)}`}>{guest.loyaltyTier.toUpperCase()}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">Total Stays</p>
          <p className="text-lg font-bold text-foreground">{guest.totalStays}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">Total Spend</p>
          <p className="text-lg font-bold text-foreground">${guest.totalSpend.toLocaleString()}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">Avg. Spend/Stay</p>
          <p className="text-lg font-bold text-foreground">${Math.round(guest.totalSpend / guest.totalStays).toLocaleString()}</p>
        </Card>
      </div>

      {/* Tabs */}
      <div className="border-b border-border">
        <div className="flex gap-1 -mb-px overflow-x-auto">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-primary text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div>
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <Card className="p-6">
              <h3 className="font-bold text-foreground mb-4">Guest Information</h3>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">ID Number</p>
                  <p className="font-semibold text-foreground">{guest.id}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Guest Type</p>
                  <p className="font-semibold text-foreground">{guest.vip ? 'VIP' : 'Regular'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Preferred Room</p>
                  <p className="font-semibold text-foreground">{guest.preferredRoom || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Loyalty Tier</p>
                  <p className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${getLoyaltyColor(guest.loyaltyTier)}`}>
                    {guest.loyaltyTier.toUpperCase()}
                  </p>
                </div>
              </div>
            </Card>

            {guest.blacklist && (
              <Card className="p-4 bg-red-500/10 border-red-500/30">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-red-400">Guest Blacklisted</p>
                    <p className="text-sm text-red-300 mt-1">{guest.blacklistReason}</p>
                  </div>
                </div>
              </Card>
            )}
          </div>
        )}

        {/* Stay History Tab */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            {stayHistory.map(stay => (
              <Card key={stay.id} className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-bold text-foreground">Room {stay.room} - {stay.roomType}</h4>
                      <span className="px-2 py-1 rounded text-xs font-semibold bg-green-500/20 text-green-400 border border-green-500/30">
                        {stay.status}
                      </span>
                    </div>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>Check-in: {new Date(stay.checkIn).toLocaleDateString()}</p>
                      <p>Check-out: {new Date(stay.checkOut).toLocaleDateString()}</p>
                      <p>{stay.nights} nights</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-foreground">${stay.amount.toLocaleString()}</p>
                    <Button variant="outline" size="sm" className="mt-2">
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Preferences Tab */}
        {activeTab === 'preferences' && (
          <div className="space-y-4">
            <Card className="p-6">
              <h3 className="font-bold text-foreground mb-4">Room Preferences</h3>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Room Type</p>
                  <p className="font-semibold text-foreground">{preferences.roomType}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Floor Preference</p>
                  <p className="font-semibold text-foreground">{preferences.floor}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Bed Type</p>
                  <p className="font-semibold text-foreground">{preferences.bedType}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Smoking</p>
                  <p className="font-semibold text-foreground">{preferences.smoking ? 'Yes' : 'No'}</p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-bold text-foreground mb-4">Service Preferences</h3>
              <div className="space-y-3">
                {[
                  { label: 'Newspaper delivery', value: preferences.newspaper },
                  { label: 'Early check-in', value: preferences.earlyCheckIn },
                  { label: 'Late checkout', value: preferences.lateCheckout },
                ].map((pref, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <p className="text-foreground">{pref.label}</p>
                    <span className={`px-3 py-1 rounded text-xs font-semibold ${pref.value ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}>
                      {pref.value ? 'Yes' : 'No'}
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            {guest.specialRequests && guest.specialRequests.length > 0 && (
              <Card className="p-6">
                <h3 className="font-bold text-foreground mb-4">Special Requests</h3>
                <ul className="space-y-2">
                  {guest.specialRequests.map((request, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-foreground">
                      <span className="w-2 h-2 rounded-full bg-primary"></span>
                      {request}
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </div>
        )}

        {/* Loyalty Tab */}
        {activeTab === 'loyalty' && (
          <div className="space-y-4">
            <Card className="p-6">
              <h3 className="font-bold text-foreground mb-4">Loyalty Points</h3>
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-muted-foreground">Current Points</p>
                  <p className="text-2xl font-bold text-primary">{loyaltyPoints.toLocaleString()}</p>
                </div>
                <div className="w-full bg-border rounded-full h-2">
                  <div className="bg-primary h-2 rounded-full" style={{ width: '85%' }}></div>
                </div>
                <p className="text-xs text-muted-foreground mt-2">{pointsUntilNextTier.toLocaleString()} points until {nextTier} tier</p>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-bold text-foreground mb-4">Tier Benefits</h3>
              <div className="space-y-3">
                {[
                  { benefit: 'Complimentary room upgrade', available: true },
                  { benefit: 'Late checkout (free)', available: true },
                  { benefit: 'Spa credit ($50)', available: true },
                  { benefit: 'Airport transfer', available: false },
                  { benefit: 'Concierge service 24/7', available: false },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <p className="text-foreground">{item.benefit}</p>
                    <span className={`text-xs font-semibold ${item.available ? 'text-green-400' : 'text-gray-500'}`}>
                      {item.available ? '✓ Available' : '✗ Next tier'}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="font-bold text-foreground mb-4">Visit Trends</h3>
              <VisitChart />
            </Card>

            <Card className="p-6">
              <h3 className="font-bold text-foreground mb-4">Spending by Year</h3>
              <SpendingChart />
            </Card>

            <Card className="p-6">
              <h3 className="font-bold text-foreground mb-4">Booking Patterns</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 rounded-lg bg-border/30">
                  <p className="text-xs text-muted-foreground mb-1">Avg Stay Duration</p>
                  <p className="text-2xl font-bold text-foreground">3.5 nights</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-border/30">
                  <p className="text-xs text-muted-foreground mb-1">Booking in Advance</p>
                  <p className="text-2xl font-bold text-foreground">45 days</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-border/30">
                  <p className="text-xs text-muted-foreground mb-1">Preferred Season</p>
                  <p className="text-2xl font-bold text-foreground">Winter</p>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Notes Tab */}
        {activeTab === 'notes' && (
          <div className="space-y-4">
            <Button
              onClick={() => setIsAddNoteOpen(true)}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              Add Note
            </Button>

            {notes.map((note, idx) => (
              <Card key={idx} className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-foreground">{note.author}</p>
                    <p className="text-xs text-muted-foreground">{new Date(note.date).toLocaleDateString()}</p>
                  </div>
                  <Button variant="outline" size="sm">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-foreground">{note.text}</p>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <Modal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          title="Edit Guest Profile"
          footer={
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  console.log('[v0] Guest profile updated:', editedGuest);
                  setIsEditModalOpen(false);
                }}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">First Name</label>
                <input
                  type="text"
                  value={editedGuest.firstName || ''}
                  onChange={(e) => setEditedGuest(prev => ({ ...prev, firstName: e.target.value }))}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Last Name</label>
                <input
                  type="text"
                  value={editedGuest.lastName || ''}
                  onChange={(e) => setEditedGuest(prev => ({ ...prev, lastName: e.target.value }))}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Email</label>
              <input
                type="email"
                value={editedGuest.email || ''}
                onChange={(e) => setEditedGuest(prev => ({ ...prev, email: e.target.value }))}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Phone</label>
              <input
                type="tel"
                value={editedGuest.phone || ''}
                onChange={(e) => setEditedGuest(prev => ({ ...prev, phone: e.target.value }))}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Country</label>
                <input
                  type="text"
                  value={editedGuest.country || ''}
                  onChange={(e) => setEditedGuest(prev => ({ ...prev, country: e.target.value }))}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">City</label>
                <input
                  type="text"
                  value={editedGuest.city || ''}
                  onChange={(e) => setEditedGuest(prev => ({ ...prev, city: e.target.value }))}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Preferred Room</label>
              <input
                type="text"
                value={editedGuest.preferredRoom || ''}
                onChange={(e) => setEditedGuest(prev => ({ ...prev, preferredRoom: e.target.value }))}
                placeholder="e.g., 502 - Suite Deluxe"
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Loyalty Tier</label>
              <select
                value={editedGuest.loyaltyTier || 'bronze'}
                onChange={(e) => setEditedGuest(prev => ({ ...prev, loyaltyTier: e.target.value as any }))}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="bronze">Bronze</option>
                <option value="silver">Silver</option>
                <option value="gold">Gold</option>
                <option value="platinum">Platinum</option>
              </select>
            </div>
          </div>
        </Modal>
      )}

      {/* Add Note Modal */}
      {isAddNoteOpen && (
        <Modal
          isOpen={isAddNoteOpen}
          onClose={() => {
            setIsAddNoteOpen(false);
            setNewNote('');
          }}
          title="Add Note"
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setIsAddNoteOpen(false);
                  setNewNote('');
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (newNote.trim()) {
                    console.log('[v0] Note added:', newNote);
                    setIsAddNoteOpen(false);
                    setNewNote('');
                  }
                }}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Add Note
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Note</label>
              <textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Add internal note about this guest..."
                rows={5}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
