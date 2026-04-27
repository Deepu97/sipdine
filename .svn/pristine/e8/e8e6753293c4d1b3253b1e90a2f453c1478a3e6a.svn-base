'use client';

import { useState, useEffect } from 'react';
import apiClient from '../../src/api/apiClient';
import { Plus, Search, Calendar, ArrowRightLeft, Eye, Edit2, Settings, CheckCircle2, Package } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { ReservationWizard } from './reservation-wizard';
import { RoomShiftModal } from './room-shift-modal';
import { ReservationEditModal } from './reservation-edit-modal';
import { RoomStatusManager } from './room-status-manager';
import { InspectionLostFound } from './inspection-lost-found';
import LivePOSGrid from './live-pos-grid'; // Ensure this import is correct

export function FrontOfficeView() {
  const [isReservationWizardOpen, setIsReservationWizardOpen] = useState(false);
  const [isRoomShiftModalOpen, setIsRoomShiftModalOpen] = useState(false);
  const [isEditReservationOpen, setIsEditReservationOpen] = useState(false);
  const [isRoomStatusOpen, setIsRoomStatusOpen] = useState(false);
  const [isInspectionOpen, setIsInspectionOpen] = useState(false);
  const [isLivePosOpen, setIsLivePosOpen] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [roomActionMenu, setRoomActionMenu] = useState<number | null>(null);
  const [isReservationModalOpen, setIsReservationModalOpen] = useState(false);

  // const rooms = Array.from({ length: 30 }, (_, i) => {
  //   const id = i + 1;
  //   const number = String(100 + id).padStart(3, '0');
  //   const statuses = ['Occupied', 'Available', 'Cleaning'];
  //   const status = statuses[id % 3];
  //   const guests = ['John Smith', 'Jane Doe', 'Robert Johnson', 'Sarah Williams', 'Michael Brown'];

  //   return {
  //     id,
  //     number,
  //     type: id % 5 === 0 ? 'Suite' : id % 3 === 0 ? 'Double' : 'Single',
  //     status,
  //     guest: status === 'Occupied' ? guests[id % guests.length] : null,
  //     checkOut: status === 'Occupied' ? `2024-02-${String((id % 28) + 1).padStart(2, '0')}` : null,
  //   };
  // });

  const [rooms, setRooms] = useState<any[]>([]);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const result = await apiClient.get('/rooms', {
          strategy: 'cache-first',
          checkLocal: async (db: any) => {
            const res = await db.execute("SELECT * FROM local_rooms");
            return res.result || [];
          },
          onServerData: async (db: any, serverData: any) => {
            await db.execute("DELETE FROM local_rooms");
            for (const room of serverData) {
              await db.execute(
                `INSERT INTO local_rooms (id, number, type, floor, status, guest, rate, checkout)
               VALUES (${room.id},'${room.number}','${room.type}',${room.floor || 0},'${room.status}','${room.guest || ''}',${room.rate || 0},'${room.checkout || ''}')`
              );
            }
          },
        });
        if (result.data && result.data.length > 0) {
          setRooms(result.data.map((r: any) => ({
            id: r.id,
            number: String(r.number),
            type: r.type || 'Standard',
            status: r.status || 'Available',
            guest: r.guest || null,
            checkOut: r.checkout || null,
          })));
        } else {
          // Fallback: generate rooms if DB is empty
          setRooms(Array.from({ length: 30 }, (_, i) => {
            const id = i + 1;
            const number = String(100 + id).padStart(3, '0');
            const statuses = ['Occupied', 'Available', 'Cleaning'];
            const status = statuses[id % 3];
            const guests = ['John Smith', 'Jane Doe', 'Robert Johnson', 'Sarah Williams', 'Michael Brown'];
            return {
              id, number,
              type: id % 5 === 0 ? 'Suite' : id % 3 === 0 ? 'Double' : 'Single',
              status,
              guest: status === 'Occupied' ? guests[id % guests.length] : null,
              checkOut: status === 'Occupied' ? `2024-02-${String((id % 28) + 1).padStart(2, '0')}` : null,
            };
          }));
        }
      } catch (e) {
        console.log('[SipNDine] Using fallback rooms');
        // Generate fallback rooms when fetch fails
        setRooms(Array.from({ length: 30 }, (_, i) => {
          const id = i + 1;
          const number = String(100 + id).padStart(3, '0');
          const statuses = ['Occupied', 'Available', 'Cleaning'];
          const status = statuses[id % 3];
          const guests = ['John Smith', 'Jane Doe', 'Robert Johnson', 'Sarah Williams', 'Michael Brown'];
          return {
            id, number,
            type: id % 5 === 0 ? 'Suite' : id % 3 === 0 ? 'Double' : 'Single',
            status,
            guest: status === 'Occupied' ? guests[id % guests.length] : null,
            checkOut: status === 'Occupied' ? `2024-02-${String((id % 28) + 1).padStart(2, '0')}` : null,
          };
        }));
      }
    };
    fetchRooms();
  }, []);




  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Occupied':
        return 'bg-blue-500/20 text-blue-400';
      case 'Available':
        return 'bg-emerald-500/20 text-emerald-400';
      case 'Cleaning':
        return 'bg-amber-500/20 text-amber-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  const filteredRooms = rooms.filter((room) => {
    // Search filter - room number or guest name
    const matchesSearch =
      room.number.includes(searchTerm) ||
      (room.guest && room.guest.toLowerCase().includes(searchTerm.toLowerCase()));

    // Status filter
    const matchesStatus = statusFilter === 'All Status' || room.status === statusFilter;

    // Date range filter - only applies to occupied rooms with checkout dates
    let matchesDateRange = true;
    if ((startDate || endDate) && room.checkOut) {
      const checkOutDate = new Date(room.checkOut);
      if (startDate) {
        const start = new Date(startDate);
        matchesDateRange = checkOutDate >= start;
      }
      if (endDate) {
        const end = new Date(endDate);
        matchesDateRange = matchesDateRange && checkOutDate <= end;
      }
    }

    return matchesSearch && matchesStatus && matchesDateRange;
  });

  const handleReservation = (roomId: number) => {
    setSelectedRoom(roomId);
    setIsReservationModalOpen(true);
  };

  const handleEditReservation = (roomId: number) => {
    setSelectedRoomId(roomId);
    setIsEditReservationOpen(true);
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-3xl font-bold text-foreground">Front Office</h2>
            <p className="text-muted-foreground">Manage reservations and room assignments</p>
          </div>
          <Button
            onClick={() => setIsReservationWizardOpen(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Reservation
          </Button>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => setIsEditReservationOpen(true)}
            variant="outline"
            className="text-xs"
          >
            <Edit2 className="w-3 h-3 mr-1" />
            Edit Reservation
          </Button>
          <Button
            onClick={() => setIsRoomStatusOpen(true)}
            variant="outline"
            className="text-xs"
          >
            <Settings className="w-3 h-3 mr-1" />
            Room Status Manager
          </Button>
          <Button
            onClick={() => setIsInspectionOpen(true)}
            variant="outline"
            className="text-xs"
          >
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Inspection & Lost/Found
          </Button>
          <Button
            onClick={() => setIsLivePosOpen(true)}
            variant="outline"
            className="text-xs"
          >
            <Package className="w-3 h-3 mr-1" />
            Live POS Orders
          </Button>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <input
            type="text"
            placeholder="Search room or guest..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-card border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 bg-card border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option>All Status</option>
          <option>Occupied</option>
          <option>Available</option>
          <option>Cleaning</option>
        </select>

        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <input
            type="date"
            placeholder="Start Date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-card border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <input
            type="date"
            placeholder="End Date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-card border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {/* Rooms Grid */}
      <div className="mb-8 grid grid-cols-3 md:grid-cols-5 lg:grid-cols-8 gap-2">
        {filteredRooms.map((room) => (
          <div
            key={room.id}
            className={`p-3 rounded-lg border transition-all relative group ${room.status === 'Occupied'
              ? 'bg-blue-500/20 border-blue-500/30 hover:border-blue-500/50'
              : room.status === 'Available'
                ? 'bg-emerald-500/20 border-emerald-500/30 hover:border-emerald-500/50'
                : 'bg-amber-500/20 border-amber-500/30 hover:border-amber-500/50'
              }`}
          >
            <div className="text-center cursor-pointer" onClick={() => handleReservation(room.id)}>
              <p className="text-sm font-bold text-foreground">{room.number}</p>
              <p className="text-xs text-muted-foreground">{room.type}</p>
              <div className="mt-2">
                <span className={`inline-block text-xs font-semibold px-2 py-1 rounded ${getStatusColor(room.status)}`}>
                  {room.status === 'Occupied' ? 'Occ' : room.status === 'Available' ? 'Avl' : 'Clg'}
                </span>
              </div>
              {room.guest && (
                <p className="text-xs text-foreground mt-1 truncate">{room.guest}</p>
              )}
            </div>
            {room.status === 'Occupied' && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleEditReservation(room.id);
                }}
                className="absolute top-1 right-1 p-1 opacity-0 group-hover:opacity-100 bg-primary hover:bg-primary/90 rounded transition-all"
                title="Edit reservation"
              >
                <Edit2 className="w-3 h-3 text-primary-foreground" />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Reservation Wizard */}
      <ReservationWizard
        isOpen={isReservationWizardOpen}
        onClose={() => setIsReservationWizardOpen(false)}
        selectedRoomId={selectedRoomId || undefined}
      />

      {/* Room Shift Modal */}
      {isRoomShiftModalOpen && selectedRoomId && (
        <RoomShiftModal
          isOpen={isRoomShiftModalOpen}
          onClose={() => {
            setIsRoomShiftModalOpen(false);
            setSelectedRoomId(null);
          }}
          currentRoom={rooms.find(r => r.id === selectedRoomId)?.number || ''}
          guestName={rooms.find(r => r.id === selectedRoomId)?.guest || ''}
        />
      )}

      {/* Reservation Edit Modal */}
      {isEditReservationOpen && (
        <ReservationEditModal
          isOpen={isEditReservationOpen}
          onClose={() => setIsEditReservationOpen(false)}
          reservation={{
            id: "RES-001",
            guestName: "John Smith",
            roomNumber: "101",
            checkIn: "2024-02-04",
            checkOut: "2024-02-07",
            adults: 2,
            children: 0,
            email: "john.smith@example.com",
            phone: "+1 (555) 123-4567",
            notes: "Guest prefers high floor"
          }}
          onSave={(updatedRes) => {
            console.log('[v0] Reservation updated:', updatedRes);
            setIsEditReservationOpen(false);
          }}
        />
      )}

      {/* Room Status Manager */}
      {isRoomStatusOpen && (
        <Modal
          isOpen={isRoomStatusOpen}
          onClose={() => setIsRoomStatusOpen(false)}
          title="Room Status Manager"
          footer={
            <Button
              variant="outline"
              onClick={() => setIsRoomStatusOpen(false)}
            >
              Close
            </Button>
          }
        >
          <RoomStatusManager rooms={rooms} />
        </Modal>
      )}

      {/* Inspection & Lost/Found */}
      {isInspectionOpen && (
        <Modal
          isOpen={isInspectionOpen}
          onClose={() => setIsInspectionOpen(false)}
          title="Post-Checkout Inspection & Lost/Found"
          footer={
            <Button
              variant="outline"
              onClick={() => setIsInspectionOpen(false)}
            >
              Close
            </Button>
          }
        >
          <InspectionLostFound />
        </Modal>
      )}

      {/* Live POS Grid */}
      {isLivePosOpen && (
        <Modal
          isOpen={isLivePosOpen}
          onClose={() => setIsLivePosOpen(false)}
          title="Live POS - Orders Grid"
          footer={
            <Button
              variant="outline"
              onClick={() => setIsLivePosOpen(false)}
            >
              Close
            </Button>
          }
        >
          <LivePOSGrid />
        </Modal>
      )}

      {/* Old Reservation Modal - Deprecated */}
      {false && (
        <Modal
          isOpen={false}
          onClose={() => { }}
          title="Old Modal"
        >
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Check-in
              </label>
              <input
                type="date"
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Check-out
              </label>
              <input
                type="date"
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Rate per Night
            </label>
            <input
              type="number"
              className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="180"
            />
          </div>
        </Modal>
      )}

      {/* Reservations Table */}
      <Card className="p-6 bg-card border-border">
        <h3 className="text-lg font-semibold text-foreground mb-4">Upcoming Reservations</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Guest Name</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Room</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Check-in</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Check-out</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Rate</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Action</th>
              </tr>
            </thead>
            <tbody>
              {rooms.filter(r => r.guest).map((room) => (
                <tr key={room.id} className="border-b border-border hover:bg-border/50">
                  <td className="py-3 px-4 text-sm text-foreground">{room.guest}</td>
                  <td className="py-3 px-4 text-sm text-foreground">{room.number}</td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">2024-02-04</td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">{room.checkOut}</td>
                  <td className="py-3 px-4 text-sm text-foreground font-medium">$180</td>
                  <td className="py-3 px-4">
                    <button className="text-primary text-sm font-medium hover:underline">Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
