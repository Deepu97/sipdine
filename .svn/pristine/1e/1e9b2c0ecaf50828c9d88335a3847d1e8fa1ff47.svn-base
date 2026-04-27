'use client';

import { useState, useEffect } from 'react';
import apiClient from '../../src/api/apiClient';
import { Plus, Calendar, Clock, Users, Wifi, Coffee, Projector, Phone, X, Edit2, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Modal } from '@/components/ui/modal';

interface MeetingRoom {
  id: string;
  name: string;
  capacity: number;
  floor: number;
  facilities: string[];
  status: 'Available' | 'Occupied' | 'Maintenance';
}

interface Booking {
  id: string;
  roomId: string;
  roomName: string;
  date: string;
  startTime: string;
  endTime: string;
  attendeesName?: string;
  facilities: string[];
  status: 'Confirmed' | 'Pending' | 'Cancelled';
  bookedBy: string;
}

const availableFacilities = [
  { id: 'coffee', label: 'Coffee', icon: Coffee },
  { id: 'tea', label: 'Tea', icon: Coffee },
  { id: 'internet', label: 'Internet', icon: Wifi },
  { id: 'projector', label: 'Projector', icon: Projector },
];

// const meetingRooms: MeetingRoom[] = [
//   { id: '1', name: 'Board Room A', capacity: 12, floor: 2, facilities: ['projector', 'internet', 'coffee'], status: 'Available' },
//   { id: '2', name: 'Conference Room B', capacity: 20, floor: 2, facilities: ['projector', 'internet', 'tea'], status: 'Available' },
//   { id: '3', name: 'Meeting Room C', capacity: 8, floor: 1, facilities: ['internet', 'coffee'], status: 'Occupied' },
//   { id: '4', name: 'Executive Suite', capacity: 30, floor: 3, facilities: ['projector', 'internet', 'coffee', 'tea'], status: 'Available' },
// ];

export function MeetingRoomView() {
  const [activeTab, setActiveTab] = useState<'calendar' | 'rooms' | 'grid'>('calendar');
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isAddRoomModalOpen, setIsAddRoomModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<MeetingRoom | null>(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedGridDate, setSelectedGridDate] = useState(new Date());

  const [meetingRooms, setMeetingRooms] = useState<MeetingRoom[]>([]);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const result = await apiClient.get('/meeting-rooms', {
          strategy: 'cache-first',
          checkLocal: async (db: any) => {
            const res = await db.execute("SELECT * FROM local_meeting_rooms");
            return res.result || [];
          },
          onServerData: async () => { },
        });
        if (result.data && result.data.length > 0) {
          setMeetingRooms(result.data.map((r: any) => {
            let facilities: string[] = [];
            try {
              if (typeof r.facilities === 'string' && r.facilities.length > 0) {
                facilities = JSON.parse(atob(r.facilities));
              } else if (Array.isArray(r.facilities)) {
                facilities = r.facilities;
              }
            } catch { facilities = []; }
            return {
              id: r.id?.toString(),
              name: r.name || '',
              capacity: Number(r.capacity) || 0,
              floor: Number(r.floor) || 1,
              facilities,
              status: (r.status || 'Available') as MeetingRoom['status'],
            };
          }));
        }
      } catch (e) {
        console.error('[SipNDine] Error fetching meeting rooms:', e);
      }
    };
    fetchRooms();
  }, [isAddRoomModalOpen]);

  // const bookings mock data
  // [
  //   { id: '1', roomId: '1', roomName: 'Board Room A', date: '2024-01-15', startTime: '09:00', endTime: '10:30', ... },
  //   { id: '2', roomId: '2', roomName: 'Conference Room B', date: '2024-01-15', startTime: '14:00', endTime: '15:30', ... },
  // ]
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const result = await apiClient.get('/meeting-bookings', {
          strategy: 'cache-first',
          checkLocal: async (db: any) => {
            const res = await db.execute("SELECT * FROM local_meeting_room_bookings");
            return res.result || [];
          },
          onServerData: async () => { },
        });
        if (result.data && result.data.length > 0) {
          const parsed = result.data.map((b: any) => {
            try {
              let facilities: string[] = [];
              try {
                facilities = b.facilities ? JSON.parse(atob(b.facilities)) : [];
              } catch { facilities = []; }
              return {
                id: b.id?.toString(),
                roomId: b.room_id?.toString() || '',
                roomName: b.room_name || '',
                date: b.date || '',
                startTime: b.start_time || '',
                endTime: b.end_time || '',
                attendeesName: (() => { try { return b.attendees_name ? atob(b.attendees_name) : ''; } catch { return b.attendees_name || ''; } })(),
                facilities,
                status: (b.status || 'Confirmed') as Booking['status'],
                bookedBy: b.booked_by || '',
              };
            } catch {
              console.warn('[SipNDine] Skipping corrupt booking row:', b);
              return null;
            }
          }).filter(Boolean);
          setBookings(parsed as Booking[]);
        }
      } catch (e) {
        console.error('[SipNDine] Error fetching bookings:', e);
      }
    };
    fetchBookings();
  }, [isBookingModalOpen]);

  const [newBooking, setNewBooking] = useState<Partial<Booking>>({
    facilities: [],
    status: 'Confirmed',
  });

  const [newRoom, setNewRoom] = useState<Partial<MeetingRoom>>({
    facilities: [],
  });

  const handleBookRoom = async () => {
    if (newBooking.roomId && newBooking.date && newBooking.startTime && newBooking.endTime) {
      const room = meetingRooms.find(r => r.id === newBooking.roomId);
      const booking: Booking = {
        id: `BK${Date.now()}`,
        roomId: newBooking.roomId,
        roomName: room?.name || '',
        date: newBooking.date,
        startTime: newBooking.startTime,
        endTime: newBooking.endTime,
        attendeesName: newBooking.attendeesName || '',
        facilities: newBooking.facilities || [],
        status: 'Confirmed',
        bookedBy: 'Admin',
      };

      try {
        await apiClient.request({
          method: 'POST',
          url: '/meeting-bookings',
          data: {
            room_id: booking.roomId,
            room_name: booking.roomName,
            date: booking.date,
            start_time: booking.startTime,
            end_time: booking.endTime,
            attendees_name: btoa(booking.attendeesName || ''),
            facilities: btoa(JSON.stringify(booking.facilities)),
            status: booking.status,
            booked_by: booking.bookedBy,
          },
          handlers: {
            optimistic: async (ctx: any) => {
              const d = ctx.request.data;
              await ctx.db.execute(
                `INSERT INTO local_meeting_room_bookings (room_id, room_name, date, start_time, end_time, attendees_name, facilities, status, booked_by, _clientMutationId)
                 VALUES ('${d.room_id}','${d.room_name}','${d.date}','${d.start_time}','${d.end_time}','${d.attendees_name}','${d.facilities}','${d.status}','${d.booked_by}','${ctx.mutationId}')`
              );
            },
            onSuccess: async () => { },
            onFailure: async (ctx: any) => {
              const status = ctx.error?.response?.status ?? 0;
              if (status >= 400 && status < 500) {
                await ctx.db.execute(
                  `DELETE FROM local_meeting_room_bookings WHERE _clientMutationId='${ctx.mutationId}'`
                );
              }
            },
          },
        });
      } catch (e) {
        console.log('[SipNDine] Booking saved locally');
      }

      setBookings([...bookings, booking]);
      setIsBookingModalOpen(false);
      setNewBooking({ facilities: [], status: 'Confirmed' });
    }
  };

  const handleAddRoom = async () => {
    if (newRoom.name && newRoom.capacity) {
      const room: MeetingRoom = {
        id: `MR${Date.now()}`,
        name: newRoom.name,
        capacity: newRoom.capacity,
        floor: newRoom.floor || 1,
        facilities: newRoom.facilities || [],
        status: 'Available',
      };

      try {
        await apiClient.request({
          method: 'POST',
          url: '/meeting-rooms',
          data: {
            name: room.name,
            capacity: room.capacity,
            floor: room.floor,
            facilities: btoa(JSON.stringify(room.facilities)),
            status: room.status,
          },
          handlers: {
            optimistic: async (ctx: any) => {
              const d = ctx.request.data;
              await ctx.db.execute(
                `INSERT INTO local_meeting_rooms (name, capacity, floor, facilities, status, _clientMutationId)
                 VALUES ('${d.name}',${d.capacity},${d.floor},'${d.facilities}','${d.status}','${ctx.mutationId}')`
              );
            },
            onSuccess: async () => { },
            onFailure: async (ctx: any) => {
              const status = ctx.error?.response?.status ?? 0;
              if (status >= 400 && status < 500) {
                await ctx.db.execute(
                  `DELETE FROM local_meeting_rooms WHERE _clientMutationId='${ctx.mutationId}'`
                );
              }
            },
          },
        });
      } catch (e) {
        console.log('[SipNDine] Room saved locally');
      }

      setMeetingRooms([...meetingRooms, room]);
      setIsAddRoomModalOpen(false);
      setNewRoom({ facilities: [] });
    }
  };

  const toggleFacility = (facilityId: string, isNew: boolean = false) => {
    if (isNew) {
      const current = newRoom.facilities || [];
      setNewRoom({
        ...newRoom,
        facilities: current.includes(facilityId)
          ? current.filter(f => f !== facilityId)
          : [...current, facilityId],
      });
    } else {
      const current = newBooking.facilities || [];
      setNewBooking({
        ...newBooking,
        facilities: current.includes(facilityId)
          ? current.filter(f => f !== facilityId)
          : [...current, facilityId],
      });
    }
  };

  // Calendar view functions
  const getDaysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const getFirstDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();

  const getBookingsForDay = (day: number) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return bookings.filter(b => b.date === dateStr);
  };

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="bg-muted/50 rounded-lg p-2 min-h-24"></div>);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dayBookings = getBookingsForDay(day);
      days.push(
        <div key={day} className="bg-card border border-border rounded-lg p-2 min-h-24 hover:border-primary/50 transition-colors">
          <p className="font-semibold text-sm text-foreground mb-1">{day}</p>
          <div className="space-y-1">
            {dayBookings.slice(0, 3).map(booking => (
              <div key={booking.id} className="text-xs bg-primary/20 text-primary rounded px-1.5 py-0.5 truncate">
                {booking.startTime} - {booking.roomName.split(' ')[0]}
              </div>
            ))}
            {dayBookings.length > 3 && (
              <p className="text-xs text-muted-foreground">+{dayBookings.length - 3} more</p>
            )}
          </div>
        </div>
      );
    }

    return days;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground">Meeting Rooms</h1>
        <div className="flex gap-3">
          <Button
            onClick={() => setIsBookingModalOpen(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            <Plus className="w-4 h-4 mr-2" />
            Book Room
          </Button>
          <Button
            onClick={() => setIsAddRoomModalOpen(true)}
            variant="outline"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Room
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-border">
        <button
          onClick={() => setActiveTab('calendar')}
          className={`px-4 py-2 font-medium border-b-2 transition-colors ${activeTab === 'calendar'
            ? 'border-primary text-primary'
            : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
        >
          <Calendar className="w-4 h-4 inline mr-2" />
          Calendar View
        </button>
        <button
          onClick={() => setActiveTab('grid')}
          className={`px-4 py-2 font-medium border-b-2 transition-colors ${activeTab === 'grid'
            ? 'border-primary text-primary'
            : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
        >
          <Clock className="w-4 h-4 inline mr-2" />
          Grid View (Day)
        </button>
        <button
          onClick={() => setActiveTab('rooms')}
          className={`px-4 py-2 font-medium border-b-2 transition-colors ${activeTab === 'rooms'
            ? 'border-primary text-primary'
            : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
        >
          <Phone className="w-4 h-4 inline mr-2" />
          All Rooms
        </button>
      </div>

      {/* Calendar View */}
      {activeTab === 'calendar' && (
        <div className="space-y-6">
          {/* Month Navigation */}
          <div className="flex items-center justify-between bg-card border border-border rounded-lg p-4">
            <button
              onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))}
              className="p-2 hover:bg-border rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold text-foreground">
              {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h2>
            <button
              onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))}
              className="p-2 hover:bg-border rounded-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-2 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center font-semibold text-sm text-muted-foreground">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2">
            {renderCalendar()}
          </div>
        </div>
      )}

      {/* Grid View - Day View */}
      {activeTab === 'grid' && (
        <div className="space-y-6">
          {/* Date Navigation */}
          <div className="flex items-center justify-between bg-card border border-border rounded-lg p-4">
            <button
              onClick={() => setSelectedGridDate(new Date(selectedGridDate.getTime() - 86400000))}
              className="p-2 hover:bg-border rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="text-center">
              <h2 className="text-lg font-bold text-foreground">
                {selectedGridDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </h2>
            </div>
            <button
              onClick={() => setSelectedGridDate(new Date(selectedGridDate.getTime() + 86400000))}
              className="p-2 hover:bg-border rounded-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Grid - Time and Rooms */}
          <div className="overflow-x-auto border border-border rounded-lg">
            <div className="inline-block min-w-full">
              {/* Header Row - Room Names */}
              <div className="flex bg-card border-b border-border">
                <div className="w-24 flex-shrink-0 border-r border-border p-3 font-semibold text-sm text-foreground bg-muted/50">
                  Time
                </div>
                {meetingRooms.map(room => (
                  <div key={room.id} className="flex-1 min-w-48 border-r border-border p-3 font-semibold text-sm text-foreground text-center bg-muted/30">
                    <div className="truncate">{room.name}</div>
                    <div className="text-xs text-muted-foreground">Floor {room.floor}</div>
                  </div>
                ))}
              </div>

              {/* Time Slots and Bookings */}
              {Array.from({ length: 16 }).map((_, hourIndex) => {
                const hour = 8 + hourIndex; // 8 AM to 12 AM
                const timeStr = `${String(hour).padStart(2, '0')}:00`;
                const nextHourStr = `${String(hour + 1).padStart(2, '0')}:00`;

                return (
                  <div key={hour} className="flex border-b border-border">
                    {/* Time Cell */}
                    <div className="w-24 flex-shrink-0 border-r border-border p-3 text-sm font-medium text-muted-foreground bg-muted/50">
                      {timeStr}
                    </div>

                    {/* Room Cells with Bookings */}
                    {meetingRooms.map(room => {
                      // Get bookings for this room on this date
                      const gridDateStr = `${selectedGridDate.getFullYear()}-${String(selectedGridDate.getMonth() + 1).padStart(2, '0')}-${String(selectedGridDate.getDate()).padStart(2, '0')}`;
                      const roomBookingsOnDate = bookings.filter(b =>
                        b.roomId === room.id && b.date === gridDateStr
                      );

                      // Check if any booking overlaps with this hour slot
                      const slotStart = hour * 60;
                      const slotEnd = (hour + 1) * 60;
                      const bookingInSlot = roomBookingsOnDate.find(booking => {
                        const [sh, sm] = booking.startTime.split(':').map(Number);
                        const [eh, em] = booking.endTime.split(':').map(Number);
                        const startMin = sh * 60 + (sm || 0);
                        const endMin = eh * 60 + (em || 0);
                        return startMin < slotEnd && endMin > slotStart;
                      });

                      return (
                        <div
                          key={`${room.id}-${hour}`}
                          className="flex-1 min-w-48 border-r border-border p-2 min-h-20 bg-white hover:bg-muted/50 transition-colors relative"
                        >
                          {bookingInSlot ? (
                            <div className="h-full bg-primary/20 border border-primary/40 rounded p-2 flex flex-col justify-between">
                              <div>
                                <p className="text-xs font-semibold text-primary truncate">
                                  {bookingInSlot.startTime} - {bookingInSlot.endTime}
                                </p>
                                {bookingInSlot.attendeesName && (
                                  <p className="text-xs text-foreground truncate mt-1">
                                    {bookingInSlot.attendeesName}
                                  </p>
                                )}
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {bookingInSlot.facilities.slice(0, 2).map(fac => {
                                  const facility = availableFacilities.find(f => f.id === fac);
                                  return (
                                    <span key={fac} className="text-xs bg-primary/30 rounded px-1 py-0.5">
                                      {facility?.label.slice(0, 1)}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setSelectedRoom(room);
                                setNewBooking({
                                  ...newBooking,
                                  roomId: room.id,
                                  date: selectedGridDate.toISOString().split('T')[0],
                                  startTime: timeStr,
                                  endTime: nextHourStr,
                                });
                                setIsBookingModalOpen(true);
                              }}
                              className="w-full h-full text-xs text-muted-foreground hover:text-foreground hover:bg-primary/10 rounded transition-colors flex items-center justify-center"
                            >
                              Available
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Rooms View */}
      {activeTab === 'rooms' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {meetingRooms.map(room => (
            <Card key={room.id} className="p-4 hover:border-primary/50 transition-colors">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-foreground">{room.name}</h3>
                  <p className="text-sm text-muted-foreground">Floor {room.floor}</p>
                </div>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${room.status === 'Available'
                  ? 'bg-emerald-500/20 text-emerald-700'
                  : room.status === 'Occupied'
                    ? 'bg-blue-500/20 text-blue-700'
                    : 'bg-amber-500/20 text-amber-700'
                  }`}>
                  {room.status}
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="w-4 h-4" />
                  Capacity: {room.capacity} people
                </div>

                <div className="flex flex-wrap gap-2">
                  {room.facilities.map(fac => {
                    const facility = availableFacilities.find(f => f.id === fac);
                    const Icon = facility?.icon || Coffee;
                    return (
                      <span key={fac} className="flex items-center gap-1 bg-primary/10 text-primary text-xs rounded px-2 py-1">
                        <Icon className="w-3 h-3" />
                        {facility?.label}
                      </span>
                    );
                  })}
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    onClick={() => {
                      setSelectedRoom(room);
                      setNewBooking({ ...newBooking, roomId: room.id });
                      setIsBookingModalOpen(true);
                    }}
                    className="flex-1 text-sm"
                    size="sm"
                  >
                    Book
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    <Edit2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Book Room Modal */}
      {isBookingModalOpen && (
        <Modal
          isOpen={isBookingModalOpen}
          onClose={() => {
            setIsBookingModalOpen(false);
            setNewBooking({ facilities: [], status: 'Confirmed' });
            setSelectedRoom(null);
          }}
          title="Book Meeting Room"
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setIsBookingModalOpen(false);
                  setNewBooking({ facilities: [], status: 'Confirmed' });
                  setSelectedRoom(null);
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleBookRoom}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Book Room
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Select Meeting Room</label>
              <select
                value={newBooking.roomId || ''}
                onChange={(e) => setNewBooking({ ...newBooking, roomId: e.target.value })}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Choose a room...</option>
                {meetingRooms.map(room => (
                  <option key={room.id} value={room.id}>
                    {room.name} (Capacity: {room.capacity})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Date</label>
                <input
                  type="date"
                  value={newBooking.date || ''}
                  onChange={(e) => setNewBooking({ ...newBooking, date: e.target.value })}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Start Time</label>
                <input
                  type="time"
                  value={newBooking.startTime || ''}
                  onChange={(e) => setNewBooking({ ...newBooking, startTime: e.target.value })}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">End Time</label>
              <input
                type="time"
                value={newBooking.endTime || ''}
                onChange={(e) => setNewBooking({ ...newBooking, endTime: e.target.value })}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Attendees Name (Optional)</label>
              <input
                type="text"
                value={newBooking.attendeesName || ''}
                onChange={(e) => setNewBooking({ ...newBooking, attendeesName: e.target.value })}
                placeholder="John Doe, Jane Smith..."
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-3">Facilities Requested</label>
              <div className="grid grid-cols-2 gap-3">
                {availableFacilities.map(facility => {
                  const Icon = facility.icon;
                  const isSelected = (newBooking.facilities || []).includes(facility.id);
                  return (
                    <button
                      key={facility.id}
                      onClick={() => toggleFacility(facility.id)}
                      className={`p-3 rounded-lg border-2 transition-all flex items-center gap-2 ${isSelected
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border text-muted-foreground hover:border-primary/50'
                        }`}
                    >
                      <Icon className="w-4 h-4" />
                      {facility.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Add Room Modal */}
      {isAddRoomModalOpen && (
        <Modal
          isOpen={isAddRoomModalOpen}
          onClose={() => {
            setIsAddRoomModalOpen(false);
            setNewRoom({ facilities: [] });
          }}
          title="Add New Meeting Room"
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setIsAddRoomModalOpen(false);
                  setNewRoom({ facilities: [] });
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddRoom}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Add Room
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Room Name</label>
              <input
                type="text"
                value={newRoom.name || ''}
                onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value })}
                placeholder="e.g., Board Room A"
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Capacity</label>
                <input
                  type="number"
                  min="1"
                  value={newRoom.capacity || ''}
                  onChange={(e) => setNewRoom({ ...newRoom, capacity: parseInt(e.target.value) })}
                  placeholder="20"
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Floor</label>
                <input
                  type="number"
                  min="1"
                  value={newRoom.floor || ''}
                  onChange={(e) => setNewRoom({ ...newRoom, floor: parseInt(e.target.value) })}
                  placeholder="1"
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-3">Available Facilities</label>
              <div className="grid grid-cols-2 gap-3">
                {availableFacilities.map(facility => {
                  const Icon = facility.icon;
                  const isSelected = (newRoom.facilities || []).includes(facility.id);
                  return (
                    <button
                      key={facility.id}
                      onClick={() => toggleFacility(facility.id, true)}
                      className={`p-3 rounded-lg border-2 transition-all flex items-center gap-2 ${isSelected
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border text-muted-foreground hover:border-primary/50'
                        }`}
                    >
                      <Icon className="w-4 h-4" />
                      {facility.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
