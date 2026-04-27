'use client';

import { useState, useEffect } from 'react';
import { Plus, Clock, CheckCircle, XCircle, Calendar, AlertCircle, Trash2, Edit2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Modal } from '@/components/ui/modal';
import apiClient from '../../src/api/apiClient';

interface WaitlistEntry {
  id: string;
  guestName: string;
  email: string;
  phone: string;
  preferredDates: { checkIn: string; checkOut: string };
  roomType: string;
  guests: number;
  priority: 'high' | 'medium' | 'low';
  dateAdded: Date;
  status: 'active' | 'confirmed' | 'cancelled';
  notes: string;
}

interface StayExtension {
  id: string;
  reservationId: string;
  guestName: string;
  currentCheckout: string;
  newCheckout: string;
  roomNumber: string;
  additionalNights: number;
  ratePerNight: number;
  totalAmount: number;
  status: 'pending' | 'approved' | 'rejected';
}

export function ReservationWaitlistExtension() {
  const [activeTab, setActiveTab] = useState<'waitlist' | 'extension'>('waitlist');

  // Waitlist state
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([]);
  const [extensions, setExtensions] = useState<StayExtension[]>([]);

  useEffect(() => {
    const fetchWaitlist = async () => {
      try {
        const result = await apiClient.get('/waitlist', {
          strategy: 'cache-first',
          checkLocal: async (db: any) => {
            const res = await db.execute("SELECT * FROM local_waitlist");
            return res.result || [];
          },
          onServerData: async () => { },
        });
        if (result.data && result.data.length > 0) {
          setWaitlist(result.data.map((w: any) => ({
            id: w.id,
            guestName: w.guest_name,
            email: w.email,
            phone: w.phone,
            preferredDates: { checkIn: w.preferred_check_in, checkOut: w.preferred_check_out },
            roomType: w.room_type,
            guests: Number(w.guests),
            priority: w.priority,
            dateAdded: new Date(w.date_added),
            status: w.status,
            notes: w.notes,
          })));
        }
      } catch (e) {
        console.log('[SipNDine] No waitlist data');
      }
    };

    const fetchExtensions = async () => {
      try {
        const result = await apiClient.get('/extensions', {
          strategy: 'cache-first',
          checkLocal: async (db: any) => {
            const res = await db.execute("SELECT * FROM local_stay_extensions");
            return res.result || [];
          },
          onServerData: async () => { },
        });
        if (result.data && result.data.length > 0) {
          setExtensions(result.data.map((e: any) => ({
            id: e.id,
            reservationId: e.reservation_id,
            guestName: e.guest_name,
            currentCheckout: e.current_checkout,
            newCheckout: e.new_checkout,
            roomNumber: e.room_number,
            additionalNights: Number(e.additional_nights),
            ratePerNight: Number(e.rate_per_night),
            totalAmount: Number(e.total_amount),
            status: e.status,
          })));
        }
      } catch (e) {
        console.log('[SipNDine] No extension data');
      }
    };

    fetchWaitlist();
    fetchExtensions();
  }, []);

  const [isAddWaitlistOpen, setIsAddWaitlistOpen] = useState(false);
  const [isExtensionModalOpen, setIsExtensionModalOpen] = useState(false);
  const [isAddExtensionOpen, setIsAddExtensionOpen] = useState(false);
  const [selectedExtension, setSelectedExtension] = useState<StayExtension | null>(null);
  const [newExtension, setNewExtension] = useState<Partial<StayExtension>>({
    status: 'pending',
  });
  const [newWaitlist, setNewWaitlist] = useState<Partial<WaitlistEntry>>({
    priority: 'medium',
  });

  const addToWaitlist = async () => {
    if (newWaitlist.guestName && newWaitlist.email && newWaitlist.preferredDates) {
      const tempId = Date.now();
      const entry: WaitlistEntry = {
        id: tempId.toString(),
        guestName: newWaitlist.guestName || '',
        email: newWaitlist.email || '',
        phone: newWaitlist.phone || '',
        preferredDates: newWaitlist.preferredDates,
        roomType: newWaitlist.roomType || 'Standard',
        guests: newWaitlist.guests || 1,
        priority: newWaitlist.priority || 'medium',
        dateAdded: new Date(),
        status: 'active',
        notes: newWaitlist.notes || '',
      };

      try {
        await apiClient.request({
          method: 'POST',
          url: '/waitlist',
          data: entry,
          handlers: {
            optimistic: async (ctx: any) => {
              await ctx.db.execute(
                `INSERT INTO local_waitlist (id, guest_name, email, phone, preferred_check_in, preferred_check_out, room_type, guests, priority, date_added, status, notes, _clientMutationId)
                 VALUES (${tempId}, '${entry.guestName}', '${entry.email}', '${entry.phone}', '${entry.preferredDates.checkIn}', '${entry.preferredDates.checkOut}', '${entry.roomType}', ${entry.guests}, '${entry.priority}', '${entry.dateAdded.toISOString()}', '${entry.status}', '${entry.notes}', '${ctx.mutationId}')`
              );
            },
            onSuccess: async () => { },
            onFailure: async (ctx: any) => { }
          }
        });
      } catch (e) {
        console.error('Waitlist add error', e);
      }

      setWaitlist([...waitlist, entry]);
      setIsAddWaitlistOpen(false);
      setNewWaitlist({ priority: 'medium' });
    }
  };

  const removeFromWaitlist = async (id: string) => {
    try {
      await apiClient.request({
        method: 'DELETE',
        url: `/waitlist/${id}`,
        handlers: {
          optimistic: async (ctx: any) => {
            await ctx.db.execute(`DELETE FROM local_waitlist WHERE id=${id}`);
          },
          onSuccess: async () => { },
          onFailure: async (ctx: any) => { }
        }
      });
    } catch (e) {
      console.error('Waitlist delete error', e);
    }
    setWaitlist(waitlist.filter(w => w.id !== id));
  };

  const confirmWaitlistEntry = async (id: string) => {
    try {
      await apiClient.request({
        method: 'PUT',
        url: `/waitlist/${id}`,
        data: { status: 'confirmed' },
        handlers: {
          optimistic: async (ctx: any) => {
            await ctx.db.execute(`UPDATE local_waitlist SET status='confirmed' WHERE id=${id}`);
          },
          onSuccess: async () => { },
          onFailure: async (ctx: any) => { }
        }
      });
    } catch (e) {
      console.error('Waitlist confirm error', e);
    }
    setWaitlist(waitlist.map(w => w.id === id ? { ...w, status: 'confirmed' } : w));
  };

  const approveExtension = async (id: string) => {
    try {
      await apiClient.request({
        method: 'PUT',
        url: `/extensions/${id}`,
        data: { status: 'approved' },
        handlers: {
          optimistic: async (ctx: any) => {
            await ctx.db.execute(`UPDATE local_stay_extensions SET status='approved' WHERE id=${id}`);
          },
          onSuccess: async () => { },
          onFailure: async (ctx: any) => { }
        }
      });
    } catch (e) {
      console.error('Extension approve error', e);
    }
    setExtensions(extensions.map(e => e.id === id ? { ...e, status: 'approved' } : e));
  };

  const rejectExtension = async (id: string) => {
    try {
      await apiClient.request({
        method: 'PUT',
        url: `/extensions/${id}`,
        data: { status: 'rejected' },
        handlers: {
          optimistic: async (ctx: any) => {
            await ctx.db.execute(`UPDATE local_stay_extensions SET status='rejected' WHERE id=${id}`);
          },
          onSuccess: async () => { },
          onFailure: async (ctx: any) => { }
        }
      });
    } catch (e) {
      console.error('Extension reject error', e);
    }
    setExtensions(extensions.map(e => e.id === id ? { ...e, status: 'rejected' } : e));
  };

  const addExtensionRequest = async () => {
    if (newExtension.reservationId && newExtension.guestName && newExtension.newCheckout) {
      const tempId = Date.now();
      const entry: StayExtension = {
        id: tempId.toString(),
        reservationId: newExtension.reservationId || '',
        guestName: newExtension.guestName || '',
        currentCheckout: newExtension.currentCheckout || '',
        newCheckout: newExtension.newCheckout || '',
        roomNumber: newExtension.roomNumber || '',
        additionalNights: newExtension.additionalNights || 1,
        ratePerNight: newExtension.ratePerNight || 0,
        totalAmount: newExtension.totalAmount || 0,
        status: 'pending',
      };

      try {
        await apiClient.request({
          method: 'POST',
          url: '/extensions',
          data: entry,
          handlers: {
            optimistic: async (ctx: any) => {
              await ctx.db.execute(
                `INSERT INTO local_stay_extensions (id, reservation_id, guest_name, current_checkout, new_checkout, room_number, additional_nights, rate_per_night, total_amount, status, _clientMutationId)
                 VALUES (${tempId}, '${entry.reservationId}', '${entry.guestName}', '${entry.currentCheckout}', '${entry.newCheckout}', '${entry.roomNumber}', ${entry.additionalNights}, ${entry.ratePerNight}, ${entry.totalAmount}, 'pending', '${ctx.mutationId}')`
              );
            },
            onSuccess: async () => { },
            onFailure: async (ctx: any) => { }
          }
        });
      } catch (e) {
        console.error('Add extension error', e);
      }

      setExtensions([...extensions, entry]);
      setIsAddExtensionOpen(false);
      setNewExtension({ status: 'pending' });
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'low': return 'bg-green-500/20 text-green-400 border-green-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-blue-400';
      case 'confirmed': return 'text-green-400';
      case 'pending': return 'text-yellow-400';
      case 'approved': return 'text-green-400';
      case 'rejected': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Waitlist & Extensions</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage guest waitlists and stay extensions</p>
          </div>
          <Button
            onClick={() => setIsAddWaitlistOpen(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Request
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('waitlist')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === 'waitlist'
              ? 'bg-primary text-primary-foreground'
              : 'bg-background border border-border text-muted-foreground hover:text-foreground'
              }`}
          >
            <Clock className="w-4 h-4 inline mr-2" />
            Waitlist ({waitlist.filter(w => w.status === 'active').length})
          </button>
          <button
            onClick={() => setActiveTab('extension')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === 'extension'
              ? 'bg-primary text-primary-foreground'
              : 'bg-background border border-border text-muted-foreground hover:text-foreground'
              }`}
          >
            <Calendar className="w-4 h-4 inline mr-2" />
            Extensions ({extensions.filter(e => e.status === 'pending').length})
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        <div className="p-6 space-y-4">
          {/* Waitlist Tab */}
          {activeTab === 'waitlist' && (
            <div className="space-y-4">
              {/* Add Button */}
              <Button
                onClick={() => setIsAddWaitlistOpen(true)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground w-full"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add to Waitlist
              </Button>

              {/* Waitlist Cards */}
              {waitlist.length === 0 ? (
                <Card className="p-8 text-center">
                  <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-foreground font-semibold">No waitlist entries</p>
                  <p className="text-sm text-muted-foreground">Add guests to the waitlist when requested dates are unavailable</p>
                </Card>
              ) : (
                waitlist.map(entry => (
                  <Card key={entry.id} className="p-4 border border-border hover:border-primary/50 transition-colors">
                    <div className="grid grid-cols-5 gap-4 items-center">
                      {/* Guest Info */}
                      <div className="space-y-1">
                        <p className="font-bold text-foreground">{entry.guestName}</p>
                        <p className="text-xs text-muted-foreground">{entry.email}</p>
                        <p className="text-xs text-muted-foreground">{entry.phone}</p>
                      </div>

                      {/* Dates & Room */}
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Preferred Dates</p>
                        <p className="text-sm font-semibold text-foreground">
                          {new Date(entry.preferredDates.checkIn).toLocaleDateString()} - {new Date(entry.preferredDates.checkOut).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-muted-foreground">{entry.roomType} • {entry.guests} guests</p>
                      </div>

                      {/* Priority & Status */}
                      <div className="space-y-2">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${getPriorityColor(entry.priority)}`}>
                          {entry.priority.charAt(0).toUpperCase() + entry.priority.slice(1)} Priority
                        </span>
                        <p className={`text-xs font-semibold ${getStatusColor(entry.status)}`}>
                          {entry.status.charAt(0).toUpperCase() + entry.status.slice(1)}
                        </p>
                      </div>

                      {/* Notes */}
                      <div className="text-sm text-muted-foreground">
                        {entry.notes || 'No special requests'}
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 justify-end">
                        {entry.status === 'active' && (
                          <>
                            <button
                              onClick={() => confirmWaitlistEntry(entry.id)}
                              className="p-2 hover:bg-green-500/20 rounded-lg transition-colors"
                              title="Confirm Room Available"
                            >
                              <CheckCircle className="w-4 h-4 text-green-400" />
                            </button>
                            <button
                              onClick={() => removeFromWaitlist(entry.id)}
                              className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
                              title="Remove from Waitlist"
                            >
                              <XCircle className="w-4 h-4 text-red-400" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          )}

          {/* Extensions Tab */}
          {activeTab === 'extension' && (
            <div className="space-y-4">
              {/* Add Extension Button */}
              <Button
                onClick={() => setIsAddExtensionOpen(true)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground w-full"
              >
                <Plus className="w-4 h-4 mr-2" />
                Request Stay Extension
              </Button>

              {extensions.length === 0 ? (
                <Card className="p-8 text-center">
                  <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-foreground font-semibold">No extension requests</p>
                  <p className="text-sm text-muted-foreground">Stay extension requests from guests will appear here</p>
                </Card>
              ) : (
                extensions.map(ext => (
                  <Card key={ext.id} className="p-4 border border-border hover:border-primary/50 transition-colors">
                    <div className="grid grid-cols-5 gap-4 items-center">
                      {/* Guest & Room Info */}
                      <div className="space-y-1">
                        <p className="font-bold text-foreground">{ext.guestName}</p>
                        <p className="text-xs text-muted-foreground">Reservation: {ext.reservationId}</p>
                        <p className="text-sm font-semibold text-primary">Room {ext.roomNumber}</p>
                      </div>

                      {/* Current vs New Checkout */}
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Current Checkout</p>
                        <p className="text-sm font-semibold text-foreground">{new Date(ext.currentCheckout).toLocaleDateString()}</p>
                      </div>

                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">New Checkout</p>
                        <p className="text-sm font-semibold text-primary">{new Date(ext.newCheckout).toLocaleDateString()}</p>
                        <p className="text-xs text-muted-foreground">+{ext.additionalNights} night{ext.additionalNights > 1 ? 's' : ''}</p>
                      </div>

                      {/* Pricing */}
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Amount</p>
                        <p className="text-lg font-bold text-primary">${ext.totalAmount}</p>
                        <p className="text-xs text-muted-foreground">${ext.ratePerNight}/night</p>
                      </div>

                      {/* Status & Actions */}
                      <div className="flex flex-col gap-2 items-end">
                        <span className={`text-xs font-semibold ${getStatusColor(ext.status)}`}>
                          {ext.status.charAt(0).toUpperCase() + ext.status.slice(1)}
                        </span>
                        {ext.status === 'pending' && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => approveExtension(ext.id)}
                              className="px-3 py-1 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded text-xs font-semibold transition-colors"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => rejectExtension(ext.id)}
                              className="px-3 py-1 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded text-xs font-semibold transition-colors"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Add Waitlist Modal */}
      {isAddWaitlistOpen && (
        <Modal
          isOpen={isAddWaitlistOpen}
          onClose={() => {
            setIsAddWaitlistOpen(false);
            setNewWaitlist({ priority: 'medium' });
          }}
          title="Add to Waitlist"
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setIsAddWaitlistOpen(false);
                  setNewWaitlist({ priority: 'medium' });
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={addToWaitlist}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Add to Waitlist
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Guest Name</label>
                <input
                  type="text"
                  value={newWaitlist.guestName || ''}
                  onChange={(e) => setNewWaitlist(prev => ({ ...prev, guestName: e.target.value }))}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Email</label>
                <input
                  type="email"
                  value={newWaitlist.email || ''}
                  onChange={(e) => setNewWaitlist(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Phone</label>
              <input
                type="tel"
                value={newWaitlist.phone || ''}
                onChange={(e) => setNewWaitlist(prev => ({ ...prev, phone: e.target.value }))}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Check-in</label>
                <input
                  type="date"
                  value={newWaitlist.preferredDates?.checkIn || ''}
                  onChange={(e) => setNewWaitlist(prev => ({
                    ...prev,
                    preferredDates: { checkOut: prev.preferredDates?.checkOut || '', checkIn: e.target.value }
                  }))}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Check-out</label>
                <input
                  type="date"
                  value={newWaitlist.preferredDates?.checkOut || ''}
                  onChange={(e) => setNewWaitlist(prev => ({
                    ...prev,
                    preferredDates: { checkIn: prev.preferredDates?.checkIn || '', checkOut: e.target.value }
                  }))}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Room Type</label>
                <select
                  value={newWaitlist.roomType || ''}
                  onChange={(e) => setNewWaitlist(prev => ({ ...prev, roomType: e.target.value }))}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Select</option>
                  <option value="Standard">Standard</option>
                  <option value="Deluxe">Deluxe</option>
                  <option value="Suite">Suite</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Guests</label>
                <input
                  type="number"
                  min="1"
                  value={newWaitlist.guests || ''}
                  onChange={(e) => setNewWaitlist(prev => ({ ...prev, guests: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Priority</label>
                <select
                  value={newWaitlist.priority || 'medium'}
                  onChange={(e) => setNewWaitlist(prev => ({ ...prev, priority: e.target.value as 'high' | 'medium' | 'low' }))}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Special Requests</label>
              <textarea
                value={newWaitlist.notes || ''}
                onChange={(e) => setNewWaitlist(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="e.g., Non-smoking, quiet room, etc."
                rows={3}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
            </div>
          </div>
        </Modal>
      )}

      {/* Add Extension Request Modal */}
      {isAddExtensionOpen && (
        <Modal
          isOpen={isAddExtensionOpen}
          onClose={() => {
            setIsAddExtensionOpen(false);
            setNewExtension({ status: 'pending' });
          }}
          title="Request Stay Extension"
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setIsAddExtensionOpen(false);
                  setNewExtension({ status: 'pending' });
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={addExtensionRequest}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Request Extension
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Reservation ID</label>
                <input
                  type="text"
                  value={newExtension.reservationId || ''}
                  onChange={(e) => setNewExtension(prev => ({ ...prev, reservationId: e.target.value }))}
                  placeholder="e.g., RES001"
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Guest Name</label>
                <input
                  type="text"
                  value={newExtension.guestName || ''}
                  onChange={(e) => setNewExtension(prev => ({ ...prev, guestName: e.target.value }))}
                  placeholder="Guest name"
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Room Number</label>
                <input
                  type="text"
                  value={newExtension.roomNumber || ''}
                  onChange={(e) => setNewExtension(prev => ({ ...prev, roomNumber: e.target.value }))}
                  placeholder="e.g., 301"
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Current Checkout</label>
                <input
                  type="date"
                  value={newExtension.currentCheckout || ''}
                  onChange={(e) => setNewExtension(prev => ({ ...prev, currentCheckout: e.target.value }))}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">New Checkout Date</label>
                <input
                  type="date"
                  value={newExtension.newCheckout || ''}
                  onChange={(e) => setNewExtension(prev => ({ ...prev, newCheckout: e.target.value }))}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Additional Nights</label>
                <input
                  type="number"
                  min="1"
                  value={newExtension.additionalNights || 1}
                  onChange={(e) => setNewExtension(prev => ({ ...prev, additionalNights: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Rate Per Night</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={newExtension.ratePerNight || 0}
                  onChange={(e) => {
                    const rate = parseFloat(e.target.value);
                    const nights = newExtension.additionalNights || 1;
                    setNewExtension(prev => ({
                      ...prev,
                      ratePerNight: rate,
                      totalAmount: rate * nights
                    }));
                  }}
                  placeholder="e.g., 200"
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Total Amount</label>
                <div className="px-3 py-2 bg-muted border border-border rounded-lg text-foreground">
                  ${(newExtension.totalAmount || 0).toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
