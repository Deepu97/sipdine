'use client';

import { useState, useEffect } from 'react';
import apiClient from '../../src/api/apiClient';
import { Search, Star, AlertTriangle, Phone, Mail, MapPin, Plus, Filter, Download, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Modal } from '@/components/ui/modal';
import { GuestProfileView } from './guest-profile-view';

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

export function GuestCRMView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [filterVIP, setFilterVIP] = useState(false);
  const [filterBlacklist, setFilterBlacklist] = useState(false);
  const [filterLoyalty, setFilterLoyalty] = useState('all');
  const [sortBy, setSortBy] = useState('lastStay');
  const [isAddGuestOpen, setIsAddGuestOpen] = useState(false);
  const [newGuest, setNewGuest] = useState<Partial<Guest>>({});

  // // Sample guest data
  // const guests: Guest[] = [
  //   {
  //     id: 'G001',
  //     firstName: 'James',
  //     lastName: 'Morrison',
  //     email: 'james.morrison@business.com',
  //     phone: '+1 (555) 123-4567',
  //     country: 'United States',
  //     city: 'New York',
  //     vip: true,
  //     blacklist: false,
  //     totalStays: 47,
  //     totalSpend: 185750,
  //     lastStay: '2026-02-08',
  //     loyaltyTier: 'platinum',
  //     preferredRoom: '502 - Suite Deluxe',
  //     specialRequests: ['High floor preferred', 'Early breakfast', 'Late checkout'],
  //   },
  //   {
  //     id: 'G002',
  //     firstName: 'Sarah',
  //     lastName: 'Williams',
  //     email: 'sarah.w@email.com',
  //     phone: '+44 20 7946 0958',
  //     country: 'United Kingdom',
  //     city: 'London',
  //     vip: false,
  //     blacklist: true,
  //     blacklistReason: 'Non-payment on previous stay',
  //     totalStays: 3,
  //     totalSpend: 4200,
  //     lastStay: '2025-12-15',
  //     loyaltyTier: 'bronze',
  //   },
  //   {
  //     id: 'G003',
  //     firstName: 'Aisha',
  //     lastName: 'Kumar',
  //     email: 'aisha.kumar@tech.com',
  //     phone: '+91 98765 43210',
  //     country: 'India',
  //     city: 'Mumbai',
  //     vip: true,
  //     blacklist: false,
  //     totalStays: 23,
  //     totalSpend: 67500,
  //     lastStay: '2026-01-28',
  //     loyaltyTier: 'gold',
  //     preferredRoom: '301 - Deluxe',
  //     specialRequests: ['Vegetarian meals', 'No housekeeping on checkout day'],
  //   },
  //   {
  //     id: 'G004',
  //     firstName: 'Michael',
  //     lastName: 'Chen',
  //     email: 'michael.chen@corp.com',
  //     phone: '+86 10 5960 6788',
  //     country: 'China',
  //     city: 'Beijing',
  //     vip: false,
  //     blacklist: false,
  //     totalStays: 12,
  //     totalSpend: 42300,
  //     lastStay: '2026-01-15',
  //     loyaltyTier: 'silver',
  //     preferredRoom: '401 - Deluxe',
  //   },
  //   {
  //     id: 'G005',
  //     firstName: 'Emma',
  //     lastName: 'Thompson',
  //     email: 'emma.thompson@consulting.com',
  //     phone: '+1 (555) 987-6543',
  //     country: 'Canada',
  //     city: 'Toronto',
  //     vip: true,
  //     blacklist: false,
  //     totalStays: 31,
  //     totalSpend: 145600,
  //     lastStay: '2026-02-05',
  //     loyaltyTier: 'platinum',
  //     preferredRoom: '503 - Suite Deluxe',
  //     specialRequests: ['Allergy-free room', 'Hypoallergenic bedding'],
  //   },
  //   {
  //     id: 'G006',
  //     firstName: 'Carlos',
  //     lastName: 'Rodriguez',
  //     email: 'carlos.r@email.com',
  //     phone: '+34 91 123 4567',
  //     country: 'Spain',
  //     city: 'Madrid',
  //     vip: false,
  //     blacklist: false,
  //     totalStays: 8,
  //     totalSpend: 28900,
  //     lastStay: '2025-11-20',
  //     loyaltyTier: 'bronze',
  //   },
  // ];

  const [guests, setGuests] = useState<Guest[]>([]);

  useEffect(() => {
    const fetchGuests = async () => {
      try {
        const result = await apiClient.get('/guests', {
          strategy: 'cache-first',
          checkLocal: async (db: any) => {
            const res = await db.execute("SELECT * FROM local_guests");
            return res.result || [];
          },
          onServerData: async () => { },
        });
        if (result.data && result.data.length > 0) {
          setGuests(result.data.map((g: any) => ({
            id: g.guest_id || `G-${g.id}`,
            firstName: g.first_name || '',
            lastName: g.last_name || '',
            email: g.email || '',
            phone: g.phone || '',
            country: g.country || '',
            city: g.city || '',
            vip: g.vip === 1,
            blacklist: g.blacklist === 1,
            blacklistReason: g.blacklist_reason || '',
            totalStays: g.total_stays || 0,
            totalSpend: g.total_spend || 0,
            lastStay: g.last_stay || '',
            loyaltyTier: (g.loyalty_tier || 'bronze').toLowerCase() as any,
            preferredRoom: g.preferred_room || '',
            specialRequests: g.special_requests ? g.special_requests.split(',') : [],
          })));
        }
      } catch (e) {
        console.log('[SipNDine] No guest data');
      }
    };
    fetchGuests();
  }, [isAddGuestOpen]);


  // Filter and sort guests
  const filteredGuests = guests
    .filter(guest => {
      if (filterVIP && !guest.vip) return false;
      if (filterBlacklist && !guest.blacklist) return false;
      if (filterLoyalty !== 'all' && guest.loyaltyTier !== filterLoyalty) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          guest.firstName.toLowerCase().includes(query) ||
          guest.lastName.toLowerCase().includes(query) ||
          guest.email.toLowerCase().includes(query) ||
          guest.phone.includes(query)
        );
      }
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
        case 'spend':
          return b.totalSpend - a.totalSpend;
        case 'stays':
          return b.totalStays - a.totalStays;
        case 'lastStay':
        default:
          return new Date(b.lastStay).getTime() - new Date(a.lastStay).getTime();
      }
    });

  const getAvatarColor = (name: string) => {
    const colors = ['bg-blue-500', 'bg-purple-500', 'bg-pink-500', 'bg-green-500', 'bg-orange-500'];
    return colors[name.charCodeAt(0) % colors.length];
  };

  const getLoyaltyColor = (tier: string) => {
    switch (tier) {
      case 'platinum': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'gold': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'silver': return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
      case 'bronze': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Guest CRM</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage and track guest profiles</p>
          </div>
          <Button
            onClick={() => setIsAddGuestOpen(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Guest
          </Button>
        </div>

        {/* Search and Filters */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by name, email, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex items-center gap-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="lastStay">Sort: Last Stay</option>
              <option value="name">Sort: Name</option>
              <option value="spend">Sort: Total Spend</option>
              <option value="stays">Sort: Total Stays</option>
            </select>

            <select
              value={filterLoyalty}
              onChange={(e) => setFilterLoyalty(e.target.value)}
              className="px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">All Loyalty Tiers</option>
              <option value="platinum">Platinum</option>
              <option value="gold">Gold</option>
              <option value="silver">Silver</option>
              <option value="bronze">Bronze</option>
            </select>

            <div className="flex gap-2">
              <button
                onClick={() => setFilterVIP(!filterVIP)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${filterVIP
                  ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                  : 'bg-background border border-border text-foreground hover:bg-border/50'
                  }`}
              >
                <Star className="w-4 h-4 inline mr-1" />
                VIP Only
              </button>
              <button
                onClick={() => setFilterBlacklist(!filterBlacklist)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${filterBlacklist
                  ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                  : 'bg-background border border-border text-foreground hover:bg-border/50'
                  }`}
              >
                <AlertTriangle className="w-4 h-4 inline mr-1" />
                Blacklist
              </button>
            </div>

            <div className="flex-1" />
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Guest List */}
      <div className="flex-1 overflow-auto">
        <div className="grid grid-cols-1 gap-4 p-6">
          {filteredGuests.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground">No guests found matching your criteria</p>
            </Card>
          ) : (
            filteredGuests.map(guest => (
              <Card
                key={guest.id}
                className="p-4 hover:border-primary/50 hover:bg-border/30 transition-all cursor-pointer"
                onClick={() => {
                  setSelectedGuest(guest);
                  setIsProfileOpen(true);
                }}
              >
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  <div className={`w-14 h-14 rounded-lg ${getAvatarColor(guest.firstName)} flex items-center justify-center text-white font-bold text-lg flex-shrink-0`}>
                    {guest.firstName.charAt(0)}{guest.lastName.charAt(0)}
                  </div>

                  {/* Guest Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-foreground text-lg">{guest.firstName} {guest.lastName}</h3>
                      {guest.vip && <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />}
                      {guest.blacklist && <AlertTriangle className="w-4 h-4 text-red-400" />}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                      <div className="flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5" />
                        {guest.email}
                      </div>
                      <div className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5" />
                        {guest.phone}
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {guest.city}, {guest.country}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getLoyaltyColor(guest.loyaltyTier)}`}>
                        {guest.loyaltyTier.charAt(0).toUpperCase() + guest.loyaltyTier.slice(1)}
                      </span>
                      <span className="text-xs text-muted-foreground">{guest.totalStays} stays</span>
                      <span className="text-xs text-muted-foreground">•</span>
                      <span className="text-xs text-foreground font-semibold">${guest.totalSpend.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="text-right flex-shrink-0">
                    <div className="mb-2">
                      <p className="text-xs text-muted-foreground">Last Stay</p>
                      <p className="font-semibold text-foreground">{new Date(guest.lastStay).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' })}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedGuest(guest);
                        setIsProfileOpen(true);
                      }}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Guest Profile Modal */}
      {isProfileOpen && selectedGuest && (
        <Modal
          isOpen={isProfileOpen}
          onClose={() => {
            setIsProfileOpen(false);
            setSelectedGuest(null);
          }}
          title={`${selectedGuest.firstName} ${selectedGuest.lastName}`}
          footer={null}
        >
          <GuestProfileView guest={selectedGuest} />
        </Modal>
      )}

      {/* Add Guest Modal */}
      {isAddGuestOpen && (
        <Modal
          isOpen={isAddGuestOpen}
          onClose={() => {
            setIsAddGuestOpen(false);
            setNewGuest({});
          }}
          title="Add New Guest"
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setIsAddGuestOpen(false);
                  setNewGuest({});
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={async () => {
                  if (newGuest.firstName && newGuest.lastName && newGuest.email && newGuest.phone) {
                    try {
                      await apiClient.request({
                        method: 'POST',
                        url: '/guests',
                        data: {
                          first_name: newGuest.firstName,
                          last_name: newGuest.lastName,
                          email: newGuest.email,
                          phone: newGuest.phone,
                          country: newGuest.country || '',
                          city: newGuest.city || '',
                          vip: newGuest.vip ? 1 : 0,
                          blacklist: newGuest.blacklist ? 1 : 0,
                          total_stays: 0,
                          total_spend: 0,
                          loyalty_tier: 'None',
                        },
                        handlers: {
                          optimistic: async (ctx: any) => {
                            const g = ctx.request.data;
                            await ctx.db.execute(
                              `INSERT INTO local_guests (first_name, last_name, email, phone, country, city, vip, blacklist, total_stays, total_spend, loyalty_tier, _clientMutationId)
           VALUES ('${g.first_name}','${g.last_name}','${g.email}','${g.phone}','${g.country}','${g.city}',${g.vip},${g.blacklist},0,0,'None','${ctx.mutationId}')`
                            );
                          },
                          onSuccess: async () => { },
                          onFailure: async (ctx: any) => {
                            const status = ctx.error?.response?.status ?? 0;
                            if (status >= 400 && status < 500) {
                              await ctx.db.execute(
                                `DELETE FROM local_guests WHERE _clientMutationId='${ctx.mutationId}'`
                              );
                            }
                          },
                        },
                      });
                    } catch (e) {
                      console.log('[SipNDine] Guest saved locally (offline)');
                    }
                    setIsAddGuestOpen(false);
                    setNewGuest({});
                  }
                }}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Add Guest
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
                  value={newGuest.firstName || ''}
                  onChange={(e) => setNewGuest(prev => ({ ...prev, firstName: e.target.value }))}
                  placeholder="First name"
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Last Name</label>
                <input
                  type="text"
                  value={newGuest.lastName || ''}
                  onChange={(e) => setNewGuest(prev => ({ ...prev, lastName: e.target.value }))}
                  placeholder="Last name"
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Email</label>
              <input
                type="email"
                value={newGuest.email || ''}
                onChange={(e) => setNewGuest(prev => ({ ...prev, email: e.target.value }))}
                placeholder="Email address"
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Phone</label>
              <input
                type="tel"
                value={newGuest.phone || ''}
                onChange={(e) => setNewGuest(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="Phone number"
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Country</label>
                <input
                  type="text"
                  value={newGuest.country || ''}
                  onChange={(e) => setNewGuest(prev => ({ ...prev, country: e.target.value }))}
                  placeholder="Country"
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">City</label>
                <input
                  type="text"
                  value={newGuest.city || ''}
                  onChange={(e) => setNewGuest(prev => ({ ...prev, city: e.target.value }))}
                  placeholder="City"
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newGuest.vip || false}
                  onChange={(e) => setNewGuest(prev => ({ ...prev, vip: e.target.checked }))}
                  className="w-4 h-4 rounded"
                />
                <span className="text-sm text-foreground">VIP Status</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newGuest.blacklist || false}
                  onChange={(e) => setNewGuest(prev => ({ ...prev, blacklist: e.target.checked }))}
                  className="w-4 h-4 rounded"
                />
                <span className="text-sm text-foreground">Blacklist</span>
              </label>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
