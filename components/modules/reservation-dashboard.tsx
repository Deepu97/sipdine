'use client';

import { useState, useEffect } from 'react';
import { Plus, Search, Filter, Calendar, DollarSign, Clock, Users, Trash2, Edit2, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Modal } from '@/components/ui/modal';
import { ReservationWizard } from './reservation-wizard';
import { ReservationEditModal } from './reservation-edit-modal';
import apiClient from '../../src/api/apiClient';

interface Reservation {
  id: string;
  guestName: string;
  email: string;
  phone: string;
  checkIn: Date;
  checkOut: Date;
  rooms: number;
  totalGuests: number;
  totalPrice: number;
  status: 'confirmed' | 'pending' | 'checked-in' | 'checked-out' | 'cancelled';
  roomNumbers: string[];
  paymentStatus: 'paid' | 'partial' | 'pending';
}

export function ReservationDashboard() {
  // const [reservations, setReservations] = useState<Reservation[]>([
  //   {
  //     id: 'RES001',
  //     guestName: 'John Smith',
  //     email: 'john@example.com',
  //     phone: '+1 (555) 123-4567',
  //     checkIn: new Date(2026, 2, 15),
  //     checkOut: new Date(2026, 2, 18),
  //     rooms: 2,
  //     totalGuests: 4,
  //     totalPrice: 1200,
  //     status: 'confirmed',
  //     roomNumbers: ['301', '302'],
  //     paymentStatus: 'paid',
  //   },
  //   {
  //     id: 'RES002',
  //     guestName: 'Sarah Johnson',
  //     email: 'sarah@example.com',
  //     phone: '+1 (555) 234-5678',
  //     checkIn: new Date(2026, 2, 16),
  //     checkOut: new Date(2026, 2, 20),
  //     rooms: 1,
  //     totalGuests: 2,
  //     totalPrice: 880,
  //     status: 'pending',
  //     roomNumbers: ['201'],
  //     paymentStatus: 'pending',
  //   },
  //   {
  //     id: 'RES003',
  //     guestName: 'Michael Brown',
  //     email: 'michael@example.com',
  //     phone: '+1 (555) 345-6789',
  //     checkIn: new Date(2026, 2, 12),
  //     checkOut: new Date(2026, 2, 15),
  //     rooms: 1,
  //     totalGuests: 1,
  //     totalPrice: 540,
  //     status: 'checked-in',
  //     roomNumbers: ['105'],
  //     paymentStatus: 'paid',
  //   },
  // ]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [isNewReservationOpen, setIsNewReservationOpen] = useState(false);
  useEffect(() => {
    const fetchReservations = async () => {
      try {
        const result = await apiClient.get('/reservations', {
          strategy: 'cache-first',
          checkLocal: async (db: any) => {
            const res = await db.execute("SELECT * FROM local_reservations");
            return res.result || [];
          },
          onServerData: async (db: any, serverData: any) => {
            await db.execute("DELETE FROM local_reservations");
            for (const r of serverData) {
              const safeSpecialRequests = btoa(r.special_requests || '');
              await db.execute(
                `INSERT INTO local_reservations (id, reservation_id, guest_name, room_number, check_in, check_out, nights, status, rate, phone, email, special_requests)
               VALUES (${r.id},'${r.reservation_id}','${r.guest_name}','${r.room_number}','${r.check_in}','${r.check_out}',${r.nights},'${r.status}',${r.rate},'${r.phone}','${r.email}','${safeSpecialRequests}')`
              );
            }
          },
        });
        console.log('[SipNDine] Fetch result:', result);
        if (result.data && result.data.length > 0) {
          // ── Group per-room rows by their BASE reservation ID ──────────
          // The wizard saves one DB row per room (RES-xxx, RES-xxx-R2 …).
          // Strip the "-Rn" suffix to find the base ID so we can merge
          // all rooms belonging to the same booking into one card.
          const grouped: Record<string, any[]> = {};
          for (const r of result.data) {
            const baseId = (r.reservation_id || `RES-${r.id}`).replace(/-R\d+$/, '');
            if (!grouped[baseId]) grouped[baseId] = [];
            grouped[baseId].push(r);
          }

          const mapped: Reservation[] = Object.entries(grouped).map(([baseId, rows]) => {
            // Use the first row as the primary record
            const primary = rows[0];

            // ── Bug 1 fix: derive guest count from combined guest_name ──
            // The wizard stores combined names like "Alice & Bob" per room.
            // Sum up the name segments across all room rows.
            const totalGuests = rows.reduce((sum, r) => {
              const name = (r.guest_name || '').trim();
              if (!name) return sum;
              return sum + name.split('&').length;
            }, 0) || 1;

            // ── Bug 2 & 3 fix: collect one room number per DB row ──────
            const roomNumbers = rows
              .map((r: any) => String(r.room_number || '').trim())
              .filter(Boolean);

            // ── Bug 5 fix: derive payment status from actual data ──────
            // Map: if rate is 0 → pending, otherwise treat as paid.
            // Adjust this mapping when a real payment field is available.
            const paymentStatus: 'paid' | 'partial' | 'pending' =
              (primary.payment_status === 'paid' || primary.payment_status === 'partial')
                ? primary.payment_status
                : primary.rate > 0
                  ? 'paid'
                  : 'pending';

            return {
              id: baseId,
              guestName: primary.guest_name,
              email: primary.email || '',
              phone: primary.phone || '',
              checkIn: new Date(primary.check_in),
              checkOut: new Date(primary.check_out),
              rooms: roomNumbers.length,
              totalGuests,
              totalPrice: rows.reduce((s: number, r: any) => s + (r.rate || 0), 0),
              status: primary.status || 'confirmed',
              roomNumbers,
              paymentStatus,
            };
          });

          setReservations(mapped);
        }
      } catch (e) {
        console.log('[SipNDine] Using empty reservations');
      }
    };
    fetchReservations();
  }, [isNewReservationOpen]);


  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPayment, setFilterPayment] = useState('all');
  const [sortBy, setSortBy] = useState('checkIn');
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [selectedEditReservation, setSelectedEditReservation] = useState<any>(null);

  const handleDeleteReservation = async (reservation: Reservation) => {
    if (!window.confirm(`Are you sure you want to delete reservation ${reservation.id}?`)) return;

    try {
      await apiClient.request({
        method: 'DELETE',
        url: `/reservations/${reservation.id}`,
        handlers: {
          optimistic: async (ctx: any) => {
            await ctx.db.execute(`DELETE FROM local_reservations where reservation_id='${reservation.id}'`);
          },
          onSuccess: async () => { },
          onFailure: async (ctx: any) => { }
        }
      });
      setReservations(reservations.filter(r => r.id !== reservation.id));
    } catch (e) {
      console.error('Failed to delete reservation', e);
    }
  };

  const handleEditReservation = async (updatedData: any) => {
    try {
      await apiClient.request({
        method: 'PUT',
        url: `/reservations/${updatedData.id}`,
        data: updatedData,
        handlers: {
          optimistic: async (ctx: any) => {
            const safeSpecialRequests = btoa(updatedData.notes || '');
            const q = `UPDATE local_reservations SET 
              guest_name='${updatedData.guestName}', 
              phone='${updatedData.phone}', 
              email='${updatedData.email}', 
              check_in='${updatedData.checkIn}', 
              check_out='${updatedData.checkOut}', 
              special_requests='${safeSpecialRequests}'
              WHERE reservation_id='${updatedData.id}'`;
            await ctx.db.execute(q);
          },
          onSuccess: async () => { },
          onFailure: async (ctx: any) => { }
        }
      });

      setReservations(reservations.map(r => {
        if (r.id === updatedData.id) {
          return {
            ...r,
            guestName: updatedData.guestName,
            email: updatedData.email,
            phone: updatedData.phone,
            checkIn: new Date(updatedData.checkIn),
            checkOut: new Date(updatedData.checkOut)
          };
        }
        return r;
      }));
    } catch (e) {
      console.error('Update failed', e);
    }
  };


  const calculateStats = () => {
    const totalReservations = reservations.length;
    const totalRevenue = reservations.reduce((sum, res) => sum + res.totalPrice, 0);
    const confirmedCount = reservations.filter(r => r.status === 'confirmed').length;
    const pendingCount = reservations.filter(r => r.status === 'pending').length;
    return { totalReservations, totalRevenue, confirmedCount, pendingCount };
  };

  const filteredReservations = reservations
    .filter(res => {
      const matchesSearch = res.guestName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        res.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        res.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = filterStatus === 'all' || res.status === filterStatus;
      const matchesPayment = filterPayment === 'all' || res.paymentStatus === filterPayment;
      return matchesSearch && matchesStatus && matchesPayment;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'checkIn':
          return new Date(a.checkIn).getTime() - new Date(b.checkIn).getTime();
        case 'price':
          return b.totalPrice - a.totalPrice;
        case 'guests':
          return b.totalGuests - a.totalGuests;
        default:
          return 0;
      }
    });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'pending': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'checked-in': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'checked-out': return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
      case 'cancelled': return 'bg-red-500/20 text-red-400 border-red-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getPaymentColor = (status: string) => {
    switch (status) {
      case 'paid': return 'text-green-400';
      case 'partial': return 'text-yellow-400';
      case 'pending': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const formatDate = (date: Date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Reservations</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage all guest reservations and bookings</p>
          </div>
          <Button
            onClick={() => setIsNewReservationOpen(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Reservation
          </Button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-4 gap-4 mb-4">
          <div className="p-4 bg-primary/10 border border-primary/20 rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">Total Reservations</p>
            <p className="text-2xl font-bold text-foreground">{calculateStats().totalReservations}</p>
          </div>
          <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">Confirmed</p>
            <p className="text-2xl font-bold text-green-400">{calculateStats().confirmedCount}</p>
          </div>
          <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">Pending</p>
            <p className="text-2xl font-bold text-yellow-400">{calculateStats().pendingCount}</p>
          </div>
          <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">Total Revenue</p>
            <p className="text-2xl font-bold text-blue-400">${calculateStats().totalRevenue.toLocaleString()}</p>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by name, email, or reservation ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">All Status</option>
            <option value="confirmed">Confirmed</option>
            <option value="pending">Pending</option>
            <option value="checked-in">Checked In</option>
            <option value="checked-out">Checked Out</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select
            value={filterPayment}
            onChange={(e) => setFilterPayment(e.target.value)}
            className="px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">All Payment</option>
            <option value="paid">Paid</option>
            <option value="partial">Partial</option>
            <option value="pending">Pending</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="checkIn">Sort: Check-In</option>
            <option value="price">Sort: Price</option>
            <option value="guests">Sort: Guests</option>
          </select>
        </div>
      </div>

      {/* Reservations List */}
      <div className="flex-1 overflow-auto">
        <div className="grid gap-4 p-6">
          {filteredReservations.map(reservation => (
            <Card key={reservation.id} className="p-4 border border-border hover:border-primary/50 transition-colors">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
                {/* Left Section - Guest Info */}
                <div className="space-y-1">
                  <p className="font-bold text-foreground">{reservation.guestName}</p>
                  <p className="text-sm text-muted-foreground">{reservation.id}</p>
                  <p className="text-xs text-muted-foreground">{reservation.email}</p>
                </div>

                {/* Dates & Rooms */}
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-foreground">
                    <Calendar className="w-4 h-4" />
                    <span>{formatDate(reservation.checkIn)} - {formatDate(reservation.checkOut)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users className="w-4 h-4" />
                    <span>{reservation.totalGuests} guests • {reservation.rooms} room{reservation.rooms > 1 ? 's' : ''}</span>
                  </div>
                </div>

                {/* Rooms */}
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Rooms</p>
                  <div className="flex gap-2">
                    {reservation.roomNumbers.map(room => (
                      <span key={room} className="px-2.5 py-1 bg-primary/20 text-primary text-xs font-semibold rounded">
                        {room}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Price & Payment */}
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-primary" />
                    <span className="font-bold text-foreground">${reservation.totalPrice}</span>
                  </div>
                  <p className={`text-xs font-semibold ${getPaymentColor(reservation.paymentStatus)}`}>
                    {reservation.paymentStatus === 'paid' ? 'Paid' : reservation.paymentStatus === 'partial' ? 'Partial' : 'Pending'}
                  </p>
                </div>

                {/* Status & Actions */}
                <div className="flex items-center justify-between">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(reservation.status)}`}>
                    {reservation.status.charAt(0).toUpperCase() + reservation.status.slice(1)}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setSelectedReservation(reservation);
                        setIsDetailsModalOpen(true);
                      }}
                      className="p-2 hover:bg-border/50 rounded-lg transition-colors"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedEditReservation({
                          id: reservation.id,
                          guestName: reservation.guestName,
                          roomNumber: reservation.roomNumbers.join(', '),
                          checkIn: reservation.checkIn.toISOString().split('T')[0],
                          checkOut: reservation.checkOut.toISOString().split('T')[0],
                          adults: reservation.totalGuests,
                          children: 0,
                          email: reservation.email,
                          phone: reservation.phone,
                          notes: ''
                        });
                        setIsEditModalOpen(true);
                      }}
                      className="p-2 hover:bg-border/50 rounded-lg transition-colors" title="Edit"
                    >
                      <Edit2 className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                    </button>
                    <button
                      onClick={() => handleDeleteReservation(reservation)}
                      className="p-2 hover:bg-border/50 rounded-lg transition-colors" title="Delete"
                    >
                      <Trash2 className="w-4 h-4 text-muted-foreground hover:text-red-400" />
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Details Modal */}
      {isDetailsModalOpen && selectedReservation && (
        <Modal
          isOpen={isDetailsModalOpen}
          onClose={() => setIsDetailsModalOpen(false)}
          title={`Reservation Details - ${selectedReservation.id}`}
          footer={
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setIsDetailsModalOpen(false)}>
                Close
              </Button>
              <Button
                onClick={() => {
                  setIsDetailsModalOpen(false);
                  setSelectedEditReservation({
                    id: selectedReservation.id,
                    guestName: selectedReservation.guestName,
                    roomNumber: selectedReservation.roomNumbers.join(', '),
                    checkIn: selectedReservation.checkIn.toISOString().split('T')[0],
                    checkOut: selectedReservation.checkOut.toISOString().split('T')[0],
                    adults: selectedReservation.totalGuests,
                    children: 0,
                    email: selectedReservation.email,
                    phone: selectedReservation.phone,
                    notes: ''
                  });
                  setIsEditModalOpen(true);
                }}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Edit Reservation
              </Button>
            </div>
          }
        >
          <div className="space-y-6">
            {/* Guest Info */}
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-3">Guest Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Name</p>
                  <p className="font-semibold text-foreground">{selectedReservation.guestName}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="font-semibold text-foreground">{selectedReservation.email}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Phone</p>
                  <p className="font-semibold text-foreground">{selectedReservation.phone}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Status</p>
                  <p className={`font-semibold ${getStatusColor(selectedReservation.status)}`}>
                    {selectedReservation.status}
                  </p>
                </div>
              </div>
            </div>

            {/* Stay Details */}
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-3">Stay Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Check-in</p>
                  <p className="font-semibold text-foreground">{formatDate(selectedReservation.checkIn)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Check-out</p>
                  <p className="font-semibold text-foreground">{formatDate(selectedReservation.checkOut)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total Guests</p>
                  <p className="font-semibold text-foreground">{selectedReservation.totalGuests}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Rooms</p>
                  <p className="font-semibold text-foreground">{selectedReservation.rooms}</p>
                </div>
              </div>
            </div>

            {/* Pricing */}
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-3">Pricing Breakdown</h3>
              {(() => {
                // ── Bug 4 fix: use real nights & actual 10% tax split ──
                const ci = new Date(selectedReservation.checkIn);
                const co = new Date(selectedReservation.checkOut);
                const nights = Math.max(1, Math.ceil((co.getTime() - ci.getTime()) / (1000 * 60 * 60 * 24)));
                const grandTotal = selectedReservation.totalPrice;
                // Grand total already includes 10% tax (as saved by the wizard)
                const subtotal = Math.round(grandTotal / 1.1);
                const tax = grandTotal - subtotal;
                return (
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Room Rate ({nights} night{nights !== 1 ? 's' : ''})</span>
                      <span className="text-foreground">${subtotal}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Taxes & Fees (10%)</span>
                      <span className="text-foreground">${tax}</span>
                    </div>
                    <div className="border-t border-border pt-2 flex justify-between font-semibold">
                      <span>Total</span>
                      <span className="text-primary">${grandTotal}</span>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </Modal>
      )}

      {/* New Reservation Wizard */}
      <ReservationWizard
        isOpen={isNewReservationOpen}
        onClose={() => setIsNewReservationOpen(false)}
      />

      {/* Edit Reservation Modal */}
      {isEditModalOpen && selectedEditReservation && (
        <ReservationEditModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedEditReservation(null);
          }}
          reservation={selectedEditReservation}
          onSave={handleEditReservation}
        />
      )}
    </div>
  );
}
