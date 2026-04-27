'use client';

import { useState, useEffect } from 'react';
import apiClient from '../../src/api/apiClient';
import { ChevronLeft, ChevronRight, Edit2, Plus, RotateCcw, Circle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Modal } from '@/components/ui/modal';
import { ReservationWizard } from './reservation-wizard';

interface Reservation {
  id: string;
  guestName: string;
  roomNumber: string;
  checkIn: Date;
  checkOut: Date;
  status: 'confirmed' | 'checked_in' | 'pending' | 'cancelled';
  vip: boolean;
  companyName?: string;
  nights: number;
  rate: number;
}

interface Room {
  id: number;
  number: string;
  type: 'Standard' | 'Deluxe' | 'Suite';
  floor: number;
  status: 'vacant_clean' | 'occupied' | 'dirty' | 'maintenance' | 'reserved';
}

export function RoomMatrixView() {
  // const [startDate, setStartDate] = useState(new Date(2026, 2, 10)); // March 10, 2026
  const [startDate, setStartDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('week');
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [filterRoomType, setFilterRoomType] = useState('all');
  const [filterFloor, setFilterFloor] = useState('all');
  const [isNewReservationModalOpen, setIsNewReservationModalOpen] = useState(false);
  // Incrementing this causes the reservations useEffect to re-run after a booking is saved
  const [reservationRefreshKey, setReservationRefreshKey] = useState(0);

  // // Sample data
  // const rooms: Room[] = [
  //   { id: 1, number: '101', type: 'Standard', floor: 1, status: 'vacant_clean' },
  //   { id: 2, number: '102', type: 'Standard', floor: 1, status: 'occupied' },
  //   { id: 3, number: '103', type: 'Deluxe', floor: 1, status: 'dirty' },
  //   { id: 4, number: '201', type: 'Deluxe', floor: 2, status: 'reserved' },
  //   { id: 5, number: '202', type: 'Suite', floor: 2, status: 'occupied' },
  //   { id: 6, number: '203', type: 'Suite', floor: 2, status: 'maintenance' },
  //   { id: 7, number: '301', type: 'Standard', floor: 3, status: 'vacant_clean' },
  //   { id: 8, number: '302', type: 'Deluxe', floor: 3, status: 'occupied' },
  // ];

  const [rooms, setRooms] = useState<Room[]>([]);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const result = await apiClient.get('/rooms', {
          strategy: 'cache-first',
          checkLocal: async (db: any) => {
            const res = await db.execute("SELECT * FROM local_rooms");
            return res.result || [];
          },
          onServerData: async () => { },
        });
        if (result.data && result.data.length > 0) {
          setRooms(result.data.map((r: any) => ({
            id: r.id,
            number: String(r.number),
            type: r.type || 'Standard',
            floor: r.floor || 1,
            status: r.status || 'vacant_clean',
          })));
        } else {
          // Fallback mock
          setRooms([
            { id: 1, number: '101', type: 'Standard', floor: 1, status: 'vacant_clean' },
            { id: 2, number: '102', type: 'Standard', floor: 1, status: 'occupied' },
            { id: 3, number: '103', type: 'Deluxe', floor: 1, status: 'dirty' },
            { id: 4, number: '201', type: 'Deluxe', floor: 2, status: 'reserved' },
            { id: 5, number: '202', type: 'Suite', floor: 2, status: 'occupied' },
            { id: 6, number: '203', type: 'Suite', floor: 2, status: 'maintenance' },
            { id: 7, number: '301', type: 'Standard', floor: 3, status: 'vacant_clean' },
            { id: 8, number: '302', type: 'Deluxe', floor: 3, status: 'occupied' },
          ]);
        }
      } catch (e) {
        console.log('[SipNDine] Using fallback rooms for matrix');
        setRooms([
          { id: 1, number: '101', type: 'Standard', floor: 1, status: 'vacant_clean' },
          { id: 2, number: '102', type: 'Standard', floor: 1, status: 'occupied' },
          { id: 3, number: '103', type: 'Deluxe', floor: 1, status: 'dirty' },
          { id: 4, number: '201', type: 'Deluxe', floor: 2, status: 'reserved' },
          { id: 5, number: '202', type: 'Suite', floor: 2, status: 'occupied' },
          { id: 6, number: '203', type: 'Suite', floor: 2, status: 'maintenance' },
          { id: 7, number: '301', type: 'Standard', floor: 3, status: 'vacant_clean' },
          { id: 8, number: '302', type: 'Deluxe', floor: 3, status: 'occupied' },
        ]);
      }
    };
    fetchRooms();
  }, []);


  // const reservations: Reservation[] = [
  //   {
  //     id: 'RES001',
  //     guestName: 'John Smith',
  //     roomNumber: '101',
  //     checkIn: new Date(2026, 2, 10),
  //     checkOut: new Date(2026, 2, 14),
  //     status: 'checked_in',
  //     vip: false,
  //     companyName: 'Acme Corp',
  //     nights: 4,
  //     rate: 180,
  //   },
  //   {
  //     id: 'RES002',
  //     guestName: 'Sarah Johnson',
  //     roomNumber: '102',
  //     checkIn: new Date(2026, 2, 11),
  //     checkOut: new Date(2026, 2, 16),
  //     status: 'confirmed',
  //     vip: true,
  //     companyName: 'Tech Industries',
  //     nights: 5,
  //     rate: 250,
  //   },
  //   {
  //     id: 'RES003',
  //     guestName: 'Mike Davis',
  //     roomNumber: '201',
  //     checkIn: new Date(2026, 2, 12),
  //     checkOut: new Date(2026, 2, 15),
  //     status: 'confirmed',
  //     vip: false,
  //     nights: 3,
  //     rate: 200,
  //   },
  //   {
  //     id: 'RES004',
  //     guestName: 'Emily Chen',
  //     roomNumber: '202',
  //     checkIn: new Date(2026, 2, 10),
  //     checkOut: new Date(2026, 2, 13),
  //     status: 'checked_in',
  //     vip: true,
  //     nights: 3,
  //     rate: 320,
  //   },
  // ];

  const [reservations, setReservations] = useState<Reservation[]>([]);

  useEffect(() => {
    const fetchReservations = async () => {
      try {
        const result = await apiClient.get('/reservations', {
          // Use local-only on refresh so we immediately see the just-saved record
          // without waiting for a server round-trip.
          strategy: reservationRefreshKey > 0 ? 'local-only' : 'cache-first',
          checkLocal: async (db: any) => {
            const res = await db.execute("SELECT * FROM local_reservations");
            return res.result || [];
          },
          onServerData: async () => { },
        });
        if (result.data && result.data.length > 0) {
          setReservations(result.data.map((r: any) => ({
            id: r.reservation_id || `RES-${r.id}`,
            guestName: r.guest_name || 'Guest',
            roomNumber: String(r.room_number || ''),
            checkIn: new Date(r.check_in || Date.now()),
            checkOut: new Date(r.check_out || Date.now()),
            status: r.status || 'confirmed',
            vip: r.vip === 1,
            companyName: r.company_name || '',
            nights: r.nights || 1,
            rate: r.rate || 0,
          })));
        }
      } catch (e) {
        console.log('[SipNDine] No reservations for matrix');
      }
    };
    fetchReservations();
  // reservationRefreshKey is the trigger — incremented every time the wizard closes
  }, [reservationRefreshKey]);


  // Generate dates for the next 7 days
  const dates = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    return date;
  });

  // Check if a reservation covers a specific date and room
  const getReservationForDateAndRoom = (roomNumber: string, date: Date) => {
    return reservations.find(res => {
      const resDate = new Date(date);
      return (
        res.roomNumber === roomNumber &&
        res.checkIn <= resDate &&
        resDate < res.checkOut
      );
    });
  };

  // Check if this is the first day of the reservation
  const isReservationStart = (reservation: Reservation, date: Date) => {
    const resDate = new Date(date);
    return reservation.checkIn.toDateString() === resDate.toDateString();
  };

  // Calculate colspan for reservation block
  const getReservationSpan = (reservation: Reservation, date: Date) => {
    if (isReservationStart(reservation, date)) {
      const resDate = new Date(date);
      let span = 0;
      const maxDate = new Date(startDate);
      maxDate.setDate(maxDate.getDate() + 6);

      const d = new Date(reservation.checkIn);
      while (d <= reservation.checkOut && d <= maxDate) {
        if (d >= resDate) span++;
        d.setDate(d.getDate() + 1);
      }
      return Math.min(span, 7);
    }
    return 0;
  };

  const handlePreviousWeek = () => {
    const newDate = new Date(startDate);
    newDate.setDate(newDate.getDate() - 7);
    setStartDate(newDate);
  };

  const handleNextWeek = () => {
    const newDate = new Date(startDate);
    newDate.setDate(newDate.getDate() + 7);
    setStartDate(newDate);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'vacant_clean': return { dot: 'bg-green-500', label: 'Clean', bg: 'bg-green-500/10' };
      case 'occupied': return { dot: 'bg-red-500', label: 'Occupied', bg: 'bg-red-500/10' };
      case 'dirty': return { dot: 'bg-yellow-500', label: 'Dirty', bg: 'bg-yellow-500/10' };
      case 'maintenance': return { dot: 'bg-purple-500', label: 'Maintenance', bg: 'bg-purple-500/10' };
      case 'reserved': return { dot: 'bg-blue-500', label: 'Reserved', bg: 'bg-blue-500/10' };
      default: return { dot: 'bg-gray-500', label: 'Unknown', bg: 'bg-gray-500/10' };
    }
  };

  const getReservationColor = (status: string, vip: boolean) => {
    let base = '';
    switch (status) {
      case 'confirmed': base = 'bg-blue-600 hover:bg-blue-700'; break;
      case 'checked_in': base = 'bg-green-600 hover:bg-green-700'; break;
      case 'pending': base = 'bg-yellow-600 hover:bg-yellow-700'; break;
      case 'cancelled': base = 'bg-red-600 hover:bg-red-700'; break;
      default: base = 'bg-blue-600 hover:bg-blue-700';
    }
    return vip ? `${base} ring-2 ring-amber-400 ring-offset-1` : base;
  };

  const formatDateHeader = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatDay = (date: Date) => {
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };

  const filteredRooms = rooms.filter(room => {
    if (filterRoomType !== 'all' && room.type !== filterRoomType) return false;
    if (filterFloor !== 'all' && room.floor !== parseInt(filterFloor)) return false;
    return true;
  });

  const occupancyRate = (reservations.length / rooms.length * 100).toFixed(0);
  const availableRooms = rooms.filter(r => r.status === 'vacant_clean').length;
  const dirtyRooms = rooms.filter(r => r.status === 'dirty').length;
  const maintenanceRooms = rooms.filter(r => r.status === 'maintenance').length;

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Top Bar */}
      <div className="border-b border-border bg-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">Room Matrix</h1>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setStartDate(new Date())}>
              <RotateCcw className="w-4 h-4 mr-1" />
              Today
            </Button>
            <Button size="sm" onClick={() => setIsNewReservationModalOpen(true)} className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Plus className="w-4 h-4 mr-1" />
              New Res
            </Button>
          </div>
        </div>

        {/* Filter Row */}
        <div className="flex items-center gap-3">
          <select
            value={filterRoomType}
            onChange={(e) => setFilterRoomType(e.target.value)}
            className="px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">All Room Types</option>
            <option value="Standard">Standard</option>
            <option value="Deluxe">Deluxe</option>
            <option value="Suite">Suite</option>
          </select>

          <select
            value={filterFloor}
            onChange={(e) => setFilterFloor(e.target.value)}
            className="px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">All Floors</option>
            <option value="1">Floor 1</option>
            <option value="2">Floor 2</option>
            <option value="3">Floor 3</option>
          </select>

          <div className="flex-1" />

          {/* View Mode Toggle */}
          <div className="flex gap-1 bg-border rounded-lg p-1">
            {(['day', 'week', 'month'] as const).map((mode) => (
              <Button
                key={mode}
                onClick={() => setViewMode(mode)}
                variant={viewMode === mode ? 'default' : 'outline'}
                size="sm"
                className="text-xs"
              >
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </Button>
            ))}
          </div>

          {/* Date Navigation */}
          <Button
            variant="outline"
            size="sm"
            onClick={handlePreviousWeek}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm font-semibold text-foreground min-w-56 text-center">
            {viewMode === 'week' && `${startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${new Date(startDate.getTime() + 6 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
            {viewMode === 'day' && startDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
            {viewMode === 'month' && startDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={handleNextWeek}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full border-collapse bg-background">
          <thead>
            <tr className="bg-card border-b-2 border-border sticky top-0 z-20">
              <th className="w-40 px-4 py-3 text-left text-sm font-semibold text-foreground border-r border-border sticky left-0 z-20 bg-card">Room</th>
              {dates.map((date, idx) => (
                <th key={idx} className="min-w-40 px-2 py-3 text-center text-sm font-semibold text-foreground border-r border-border bg-card">
                  <div className="text-xs text-muted-foreground font-normal">{formatDay(date)}</div>
                  <div className="text-foreground font-bold">{formatDateHeader(date)}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredRooms.map((room) => {
              const statusInfo = getStatusColor(room.status);
              return (
                <tr key={room.id} className="border-b border-border hover:bg-border/30 transition-colors">
                  <td className={`px-4 py-3 text-sm font-semibold text-foreground border-r border-border sticky left-0 z-10 bg-background ${statusInfo.bg}`}>
                    <div className="flex items-center gap-2">
                      <Circle className={`w-2.5 h-2.5 flex-shrink-0 ${statusInfo.dot}`} fill="currentColor" />
                      <div>
                        <div className="font-bold text-base">{room.number}</div>
                        <div className="text-xs text-muted-foreground">{room.type} • Floor {room.floor}</div>
                      </div>
                    </div>
                  </td>
                  {dates.map((date, idx) => {
                    const booking = getReservationForDateAndRoom(room.number, date);
                    const isStart = booking && isReservationStart(booking, date);
                    const span = isStart ? getReservationSpan(booking, date) : 0;

                    // Skip if this is not the first day of a booking
                    if (booking && !isStart) {
                      return null;
                    }

                    return (
                      <td
                        key={idx}
                        colSpan={span || 1}
                        className="min-w-40 px-1.5 py-1.5 border-r border-border"
                      >
                        {booking && isStart ? (
                          <button
                            onClick={() => {
                              setSelectedReservation(booking);
                              setIsDetailModalOpen(true);
                            }}
                            className={`w-full px-2.5 py-2 rounded-md text-white text-xs font-bold cursor-pointer transition-all shadow-sm hover:shadow-md ${getReservationColor(booking.status, booking.vip)}`}
                          >
                            <div className="truncate text-sm">{booking.guestName}</div>
                            <div className="text-xs opacity-90">{booking.id}</div>
                            <div className="text-xs opacity-85 font-normal">{booking.nights}N • ${booking.rate}</div>
                          </button>
                        ) : !booking ? (
                          <div className="py-5 text-xs text-muted-foreground">Available</div>
                        ) : null}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer Status Bar */}
      <div className="border-t border-border bg-card p-4 flex items-center justify-between text-sm">
        <div className="flex items-center gap-8">
          <div>
            <span className="text-muted-foreground">Occupancy Rate:</span>
            <span className="font-bold text-foreground ml-2">{occupancyRate}%</span>
          </div>
          <div>
            <span className="text-muted-foreground">Available Rooms:</span>
            <span className="font-bold text-green-400 ml-2">{availableRooms}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Dirty Rooms:</span>
            <span className="font-bold text-yellow-400 ml-2">{dirtyRooms}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Maintenance:</span>
            <span className="font-bold text-purple-400 ml-2">{maintenanceRooms}</span>
          </div>
        </div>
      </div>

      {/* Booking Details Modal */}
      {isDetailModalOpen && selectedReservation && (
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => {
            setIsDetailModalOpen(false);
            setSelectedReservation(null);
          }}
          title={`Booking Details - ${selectedReservation.id}`}
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setIsDetailModalOpen(false);
                  setSelectedReservation(null);
                }}
              >
                Close
              </Button>
              <Button
                onClick={() => setIsEditModalOpen(true)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground flex items-center gap-2"
              >
                <Edit2 className="w-4 h-4" />
                Edit Booking
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-background border border-border rounded">
                <p className="text-xs text-muted-foreground">Booking ID</p>
                <p className="font-bold text-foreground text-lg">{selectedReservation.id}</p>
              </div>
              <div className="p-3 bg-background border border-border rounded">
                <p className="text-xs text-muted-foreground">Room</p>
                <p className="font-bold text-foreground text-lg">{selectedReservation.roomNumber}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-background border border-border rounded">
                <p className="text-xs text-muted-foreground">Guest Name</p>
                <p className="font-semibold text-foreground">{selectedReservation.guestName}</p>
              </div>
              <div className="p-3 bg-background border border-border rounded">
                <p className="text-xs text-muted-foreground">Status</p>
                <p className="font-semibold capitalize text-blue-400">{selectedReservation.status.replace('_', ' ')}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-background border border-border rounded">
                <p className="text-xs text-muted-foreground">Check-in</p>
                <p className="font-semibold text-foreground">{selectedReservation.checkIn.toLocaleDateString()}</p>
              </div>
              <div className="p-3 bg-background border border-border rounded">
                <p className="text-xs text-muted-foreground">Check-out</p>
                <p className="font-semibold text-foreground">{selectedReservation.checkOut.toLocaleDateString()}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-background border border-border rounded">
                <p className="text-xs text-muted-foreground">Nights</p>
                <p className="font-bold text-primary text-lg">{selectedReservation.nights}</p>
              </div>
              <div className="p-3 bg-background border border-border rounded">
                <p className="text-xs text-muted-foreground">Rate per Night</p>
                <p className="font-bold text-foreground text-lg">${selectedReservation.rate}</p>
              </div>
            </div>

            <div className="p-3 bg-background border border-border rounded">
              <p className="text-xs text-muted-foreground">Company</p>
              <p className="font-semibold text-foreground">{selectedReservation.companyName || 'Individual'}</p>
            </div>

            {selectedReservation.vip && (
              <div className="p-3 bg-amber-500/20 border-2 border-amber-500 rounded">
                <p className="text-sm font-semibold text-amber-300">VIP Guest</p>
                <p className="text-xs text-amber-200">This is a VIP reservation with priority service</p>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Edit Booking Modal */}
      {isEditModalOpen && selectedReservation && (
        <Modal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          title={`Edit Booking - ${selectedReservation.id}`}
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setIsEditModalOpen(false)}
              >
                Cancel
              </Button>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                Save Changes
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Guest Name</label>
              <input
                type="text"
                defaultValue={selectedReservation.guestName}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Check-in Date</label>
                <input
                  type="date"
                  defaultValue={selectedReservation.checkIn.toISOString().split('T')[0]}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Check-out Date</label>
                <input
                  type="date"
                  defaultValue={selectedReservation.checkOut.toISOString().split('T')[0]}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Rate per Night</label>
                <input
                  type="number"
                  defaultValue={selectedReservation.rate}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Status</label>
                <select
                  defaultValue={selectedReservation.status}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="confirmed">Confirmed</option>
                  <option value="checked_in">Checked In</option>
                  <option value="pending">Pending</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Company Name</label>
              <input
                type="text"
                defaultValue={selectedReservation.companyName || ''}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  defaultChecked={selectedReservation.vip}
                  className="w-4 h-4 border border-border rounded"
                />
                <span className="text-sm font-medium text-foreground">VIP Guest</span>
              </label>
            </div>
          </div>
        </Modal>
      )}

      {/* New Reservation Wizard Modal */}
      {isNewReservationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <div className="bg-card w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl border border-border shadow-lg relative">
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-4 top-4"
              onClick={() => setIsNewReservationModalOpen(false)}
            >
              Close
            </Button>
            <div className="p-6">
              <ReservationWizard
                isOpen={true}
                onClose={() => {
                  setIsNewReservationModalOpen(false);
                  // Trigger immediate re-fetch of reservations so the matrix
                  // updates without requiring a full page reload.
                  setReservationRefreshKey(k => k + 1);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
