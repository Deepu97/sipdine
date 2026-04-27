'use client';

import { useState, useEffect } from 'react';
import apiClient from '../../src/api/apiClient';
import { Calendar, Grid3x3, Plus, ChevronLeft, ChevronRight, Trash2, Edit2, Clock, Users, DollarSign, FileText, Utensils } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Modal } from '@/components/ui/modal';

interface BanquetHall {
  id: string;
  name: string;
  capacity: number;
  basePricePerPlate: number;
  availableSlots: TimeSlot[];
}

interface TimeSlot {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  displayName: string;
}

interface BanquetBooking {
  id: string;
  hallId: string;
  date: string;
  slot: TimeSlot;
  minimumGuests: number;
  pricePerPlate: number;
  finalPrice: number;
  foodMenu: string;
  facilities: string[];
  additionalServices: AdditionalService[];
  notes: string;
  clientName?: string;
}

interface AdditionalService {
  id: string;
  name: string;
  price: number;
}

const timeSlots: TimeSlot[] = [
  { id: 'morning', name: 'Morning', startTime: '08:00', endTime: '12:00', displayName: 'Morning (8 AM - 12 PM)' },
  { id: 'afternoon', name: 'Afternoon', startTime: '12:00', endTime: '17:00', displayName: 'Afternoon (12 PM - 5 PM)' },
  { id: 'evening', name: 'Evening', startTime: '17:00', endTime: '22:00', displayName: 'Evening (5 PM - 10 PM)' },
  { id: 'night', name: 'Night', startTime: '22:00', endTime: '06:00', displayName: 'Night (10 PM - 6 AM)' },
  { id: 'fullday', name: 'Full Day', startTime: '08:00', endTime: '22:00', displayName: 'Full Day (8 AM - 10 PM)' },
  { id: 'daynight', name: 'Day-Night', startTime: '12:00', endTime: '06:00', displayName: 'Day-Night (12 PM - 6 AM)' },
];

const availableFacilities = [
  { id: 'coffee', label: 'Coffee', icon: '☕', price: 5000 },
  { id: 'tea', label: 'Tea', icon: '🫖', price: 3000 },
  { id: 'internet', label: 'Internet', icon: '📡', price: 2000 },
  { id: 'projector', label: 'Projector', icon: '🎬', price: 8000 },
  { id: 'soundsystem', label: 'Sound System', icon: '🔊', price: 12000 },
  { id: 'valet', label: 'Valet Parking', icon: '🚗', price: 10000 },
  { id: 'wifi', label: 'WiFi', icon: '📶', price: 2500 },
  { id: 'catering', label: 'Full Catering', icon: '🍽️', price: 50000 },
];

export function BanquetHallView() {
  const [activeTab, setActiveTab] = useState<'calendar' | 'grid' | 'slotgrid'>('calendar');
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isAddHallModalOpen, setIsAddHallModalOpen] = useState(false);
  const [isBillingModalOpen, setIsBillingModalOpen] = useState(false);
  const [isEditingBooking, setIsEditingBooking] = useState(false);
  const [editingBookingId, setEditingBookingId] = useState<string | null>(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedGridDate, setSelectedGridDate] = useState(new Date());
  const [billingData, setBillingData] = useState<any>(null);

  // const [banquetHalls, setBanquetHalls] = useState<BanquetHall[]>([
  //   { id: '1', name: 'Grand Ballroom', capacity: 500, basePricePerPlate: 800, availableSlots: timeSlots },
  //   { id: '2', name: 'Crystal Palace', capacity: 300, basePricePerPlate: 600, availableSlots: timeSlots },
  //   { id: '3', name: 'Royal Hall', capacity: 150, basePricePerPlate: 500, availableSlots: timeSlots },
  // ]);

  const [banquetHalls, setBanquetHalls] = useState<BanquetHall[]>([]);

  useEffect(() => {
    const fetchHalls = async () => {
      try {
        const result = await apiClient.get('/banquet-halls', {
          strategy: 'cache-first',
          checkLocal: async (db: any) => {
            const res = await db.execute("SELECT * FROM local_banquet_halls");
            return res.result || [];
          },
          onServerData: async () => { },
        });
        if (result.data && result.data.length > 0) {
          setBanquetHalls(result.data.map((h: any) => ({
            id: h.id?.toString(),
            name: h.name || '',
            capacity: Number(h.capacity) || 0,
            basePricePerPlate: Number(h.base_price_per_plate) || 0,
            availableSlots: timeSlots,
          })));
        }
      } catch (e) {
        console.log('[SipNDine] No banquet hall data');
      }
    };
    fetchHalls();
  }, [isAddHallModalOpen]);

  // const [bookings] mock data commented out
  const [bookings, setBookings] = useState<BanquetBooking[]>([]);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const result = await apiClient.get('/banquet-bookings', {
          strategy: 'cache-first',
          checkLocal: async (db: any) => {
            const res = await db.execute("SELECT * FROM local_banquet_bookings");
            return res.result || [];
          },
          onServerData: async () => { },
        });
        if (result.data && result.data.length > 0) {
          setBookings(result.data.map((b: any) => {
            let facilities: string[] = [];
            try {
              if (typeof b.facilities === 'string' && b.facilities.length > 0) {
                facilities = JSON.parse(atob(b.facilities));
              } else if (Array.isArray(b.facilities)) {
                facilities = b.facilities;
              }
            } catch { facilities = []; }
            let additionalServices: any[] = [];
            try {
              if (typeof b.additional_services === 'string' && b.additional_services.length > 0) {
                additionalServices = JSON.parse(atob(b.additional_services));
              } else if (Array.isArray(b.additional_services)) {
                additionalServices = b.additional_services;
              }
            } catch { additionalServices = []; }
            return {
              id: b.id?.toString(),
              hallId: b.hall_id?.toString() || '',
              date: b.date || '',
              slot: timeSlots.find(s => s.id === b.slot_id) || timeSlots[0],
              minimumGuests: Number(b.minimum_guests) || 0,
              pricePerPlate: Number(b.price_per_plate) || 0,
              finalPrice: Number(b.final_price) || 0,
              foodMenu: (() => { try { return b.food_menu ? atob(b.food_menu) : ''; } catch { return b.food_menu || ''; } })(),
              facilities,
              additionalServices,
              notes: (() => { try { return b.notes ? atob(b.notes) : ''; } catch { return b.notes || ''; } })(),
              clientName: (() => { try { return b.client_name ? atob(b.client_name) : ''; } catch { return b.client_name || ''; } })(),
            };
          }));
        }
      } catch (e) {
        console.log('[SipNDine] No banquet bookings');
      }
    };
    fetchBookings();
  }, [isBookingModalOpen]);

  const [newBooking, setNewBooking] = useState<Partial<BanquetBooking>>({
    slot: timeSlots[0],
    facilities: [],
    additionalServices: [],
  });

  const [newHall, setNewHall] = useState<Partial<BanquetHall>>({
    availableSlots: timeSlots,
  });

  const handleBookBanquetHall = async () => {
    if (newBooking.hallId && newBooking.date && newBooking.slot && newBooking.minimumGuests && newBooking.finalPrice) {
      if (isEditingBooking && editingBookingId) {
        const updatedBooking = {
          ...bookings.find(b => b.id === editingBookingId)!,
          hallId: newBooking.hallId!,
          date: newBooking.date!,
          slot: newBooking.slot!,
          minimumGuests: newBooking.minimumGuests!,
          pricePerPlate: newBooking.pricePerPlate || 0,
          finalPrice: newBooking.finalPrice!,
          foodMenu: newBooking.foodMenu || '',
          facilities: newBooking.facilities || [],
          additionalServices: newBooking.additionalServices || [],
          notes: newBooking.notes || '',
          clientName: newBooking.clientName,
        };

        try {
          await apiClient.request({
            method: 'PUT',
            url: `/banquet-bookings/${editingBookingId}`,
            data: {
              id: editingBookingId,
              hall_id: updatedBooking.hallId,
              date: updatedBooking.date,
              slot_id: updatedBooking.slot.id,
              slot_name: updatedBooking.slot.name,
              slot_start_time: updatedBooking.slot.startTime,
              slot_end_time: updatedBooking.slot.endTime,
              slot_display_name: btoa(updatedBooking.slot.displayName || ''),
              minimum_guests: updatedBooking.minimumGuests,
              price_per_plate: updatedBooking.pricePerPlate,
              final_price: updatedBooking.finalPrice,
              food_menu: btoa(updatedBooking.foodMenu || ''),
              facilities: btoa(JSON.stringify(updatedBooking.facilities)),
              additional_services: btoa(JSON.stringify(updatedBooking.additionalServices)),
              notes: btoa(updatedBooking.notes || ''),
              client_name: btoa(updatedBooking.clientName || ''),
            },
            handlers: {
              optimistic: async (ctx: any) => {
                const d = ctx.request.data;
                await ctx.db.execute(
                  `UPDATE local_banquet_bookings SET hall_id='${d.hall_id}', date='${d.date}', slot_id='${d.slot_id}', slot_name='${d.slot_name}', slot_start_time='${d.slot_start_time}', slot_end_time='${d.slot_end_time}', slot_display_name='${d.slot_display_name}', minimum_guests=${d.minimum_guests}, price_per_plate=${d.price_per_plate}, final_price=${d.final_price}, food_menu='${d.food_menu}', facilities='${d.facilities}', additional_services='${d.additional_services}', notes='${d.notes}', client_name='${d.client_name}' WHERE id=${d.id}`
                );
              },
              onSuccess: async () => { },
              onFailure: async () => { },
            },
          });
        } catch (e) {
          console.error('[SipNDine] Banquet edit error:', e);
        }

        setBookings(bookings.map(b => b.id === editingBookingId ? updatedBooking : b) as BanquetBooking[]);
        setIsEditingBooking(false);
        setEditingBookingId(null);
      } else {
        const booking: BanquetBooking = {
          id: `B${Date.now()}`,
          hallId: newBooking.hallId!,
          date: newBooking.date!,
          slot: newBooking.slot!,
          minimumGuests: newBooking.minimumGuests!,
          pricePerPlate: newBooking.pricePerPlate || 0,
          finalPrice: newBooking.finalPrice!,
          foodMenu: newBooking.foodMenu || '',
          facilities: newBooking.facilities || [],
          additionalServices: newBooking.additionalServices || [],
          notes: newBooking.notes || '',
          clientName: newBooking.clientName,
        };

        try {
          await apiClient.request({
            method: 'POST',
            url: '/banquet-bookings',
            data: {
              hall_id: booking.hallId,
              date: booking.date,
              slot_id: booking.slot.id,
              slot_name: booking.slot.name,
              slot_start_time: booking.slot.startTime,
              slot_end_time: booking.slot.endTime,
              slot_display_name: btoa(booking.slot.displayName || ''),
              minimum_guests: booking.minimumGuests,
              price_per_plate: booking.pricePerPlate,
              final_price: booking.finalPrice,
              food_menu: btoa(booking.foodMenu || ''),
              facilities: btoa(JSON.stringify(booking.facilities)),
              additional_services: btoa(JSON.stringify(booking.additionalServices)),
              notes: btoa(booking.notes || ''),
              client_name: btoa(booking.clientName || ''),
            },
            handlers: {
              optimistic: async (ctx: any) => {
                const d = ctx.request.data;
                await ctx.db.execute(
                  `INSERT INTO local_banquet_bookings (hall_id, date, slot_id, slot_name, slot_start_time, slot_end_time, slot_display_name, minimum_guests, price_per_plate, final_price, food_menu, facilities, additional_services, notes, client_name, _clientMutationId)
                   VALUES ('${d.hall_id}','${d.date}','${d.slot_id}','${d.slot_name}','${d.slot_start_time}','${d.slot_end_time}','${d.slot_display_name}',${d.minimum_guests},${d.price_per_plate},${d.final_price},'${d.food_menu}','${d.facilities}','${d.additional_services}','${d.notes}','${d.client_name}','${ctx.mutationId}')`
                );
              },
              onSuccess: async () => { },
              onFailure: async (ctx: any) => {
                const status = ctx.error?.response?.status ?? 0;
                if (status >= 400 && status < 500) {
                  await ctx.db.execute(
                    `DELETE FROM local_banquet_bookings WHERE _clientMutationId='${ctx.mutationId}'`
                  );
                }
              },
            },
          });
        } catch (e) {
          console.error('[SipNDine] Banquet booking error:', e);
        }

        setBookings([...bookings, booking]);
      }
      setIsBookingModalOpen(false);
      setNewBooking({ slot: timeSlots[0], facilities: [], additionalServices: [] });
    }
  };

  const handleEditBooking = (booking: BanquetBooking) => {
    setNewBooking(booking);
    setIsEditingBooking(true);
    setEditingBookingId(booking.id);
    setIsBookingModalOpen(true);
  };

  const handleGenerateBilling = (booking: BanquetBooking) => {
    setBillingData({ booking, totalGuests: booking.minimumGuests });
    setIsBillingModalOpen(true);
  };

  const calculateFacilityCosts = (facilities: string[]) => {
    return facilities.reduce((sum, fac) => {
      const facility = availableFacilities.find(f => f.id === fac);
      return sum + (facility?.price || 0);
    }, 0);
  };

  const calculateTotalAmount = (booking: BanquetBooking, totalGuests: number) => {
    const baseAmount = booking.pricePerPlate * totalGuests;
    const facilityCost = calculateFacilityCosts(booking.facilities);
    const serviceCost = booking.additionalServices.reduce((sum, service) => sum + service.price, 0);
    return baseAmount + facilityCost + serviceCost;
  };

  const handleAddHall = async () => {
    if (newHall.name && newHall.capacity && newHall.basePricePerPlate) {
      const hall: BanquetHall = {
        id: `H${Date.now()}`,
        name: newHall.name,
        capacity: newHall.capacity,
        basePricePerPlate: newHall.basePricePerPlate,
        availableSlots: timeSlots,
      };

      try {
        await apiClient.request({
          method: 'POST',
          url: '/banquet-halls',
          data: {
            name: hall.name,
            capacity: hall.capacity,
            base_price_per_plate: hall.basePricePerPlate,
            available_slots: btoa(JSON.stringify(hall.availableSlots)),
          },
          handlers: {
            optimistic: async (ctx: any) => {
              const d = ctx.request.data;
              await ctx.db.execute(
                `INSERT INTO local_banquet_halls (name, capacity, base_price_per_plate, available_slots, _clientMutationId)
                 VALUES ('${d.name}',${d.capacity},${d.base_price_per_plate},'${d.available_slots}','${ctx.mutationId}')`
              );
            },
            onSuccess: async () => { },
            onFailure: async (ctx: any) => {
              const status = ctx.error?.response?.status ?? 0;
              if (status >= 400 && status < 500) {
                await ctx.db.execute(
                  `DELETE FROM local_banquet_halls WHERE _clientMutationId='${ctx.mutationId}'`
                );
              }
            },
          },
        });
      } catch (e) {
        console.log('[SipNDine] Banquet hall saved locally');
      }

      setBanquetHalls([...banquetHalls, hall]);
      setIsAddHallModalOpen(false);
      setNewHall({ availableSlots: timeSlots });
    }
  };

  const getBookingsForDate = (date: Date) => {
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    return bookings.filter(b => b.date === dateStr);
  };

  const getDaysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();

  const getFirstDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();

  const getCalendarDays = (date: Date) => {
    const days = [];
    const daysInMonth = getDaysInMonth(date);
    const firstDay = getFirstDayOfMonth(date);

    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    return days;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Banquet Hall Booking</h1>
          <p className="text-muted-foreground mt-1">Manage banquet hall bookings and events</p>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={() => setIsAddHallModalOpen(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Banquet Hall
          </Button>
          <Button
            onClick={() => setIsBookingModalOpen(true)}
            className="bg-accent hover:bg-accent/90 text-accent-foreground flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Book Banquet Hall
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
          <Grid3x3 className="w-4 h-4 inline mr-2" />
          Grid View (Slot-wise)
        </button>
        <button
          onClick={() => setActiveTab('slotgrid')}
          className={`px-4 py-2 font-medium border-b-2 transition-colors ${activeTab === 'slotgrid'
            ? 'border-primary text-primary'
            : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
        >
          <Grid3x3 className="w-4 h-4 inline mr-2" />
          Grid View (Time-wise)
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

          {/* Calendar Grid */}
          <Card className="p-6">
            {/* Day Headers */}
            <div className="grid grid-cols-7 gap-2 mb-4">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="text-center font-semibold text-foreground text-sm py-2">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Days */}
            <div className="grid grid-cols-7 gap-2">
              {getCalendarDays(currentDate).map((day, idx) => {
                if (!day) return <div key={`empty-${idx}`} className="aspect-square" />;

                const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
                const dayBookings = getBookingsForDate(date);

                return (
                  <div
                    key={day}
                    className="aspect-square border border-border rounded-lg p-2 hover:bg-muted/50 transition-colors cursor-pointer bg-card"
                  >
                    <div className="text-sm font-semibold text-foreground mb-1">{day}</div>
                    <div className="space-y-1 text-xs">
                      {dayBookings.slice(0, 2).map(booking => {
                        const hall = banquetHalls.find(h => h.id === booking.hallId);
                        return (
                          <div
                            key={booking.id}
                            className="bg-primary/20 text-primary rounded px-1 py-0.5 truncate"
                            title={`${hall?.name} - ${booking.slot.displayName}`}
                          >
                            {booking.slot.name}
                          </div>
                        );
                      })}
                      {dayBookings.length > 2 && (
                        <div className="text-muted-foreground">+{dayBookings.length - 2} more</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Bookings List */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-foreground">Recent Bookings</h3>
            {bookings.length === 0 ? (
              <Card className="p-6 text-center text-muted-foreground">No bookings yet</Card>
            ) : (
              bookings.slice(-5).reverse().map(booking => {
                const hall = banquetHalls.find(h => h.id === booking.hallId);
                return (
                  <Card key={booking.id} className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold text-foreground">{hall?.name}</h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          {new Date(booking.date).toLocaleDateString()} | {booking.slot.displayName}
                        </p>
                        <div className="grid grid-cols-2 gap-4 mt-3 text-sm">
                          <div>
                            <span className="text-muted-foreground">Guests: </span>
                            <span className="font-medium text-foreground">{booking.minimumGuests}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Final Price: </span>
                            <span className="font-medium text-foreground">₹{booking.finalPrice.toLocaleString()}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Per Plate: </span>
                            <span className="font-medium text-foreground">₹{booking.pricePerPlate}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Menu: </span>
                            <span className="font-medium text-foreground">{booking.foodMenu}</span>
                          </div>
                        </div>
                        {booking.facilities.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-3">
                            {booking.facilities.map(facId => {
                              const facility = availableFacilities.find(f => f.id === facId);
                              return (
                                <span key={facId} className="bg-primary/10 text-primary text-xs px-2 py-1 rounded">
                                  {facility?.label}
                                </span>
                              );
                            })}
                          </div>
                        )}
                        {booking.notes && (
                          <p className="text-xs text-muted-foreground mt-2 italic">Note: {booking.notes}</p>
                        )}
                      </div>
                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => handleEditBooking(booking)}
                          className="p-2 hover:bg-border rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4 text-primary" />
                        </button>
                        <button
                          onClick={async () => {
                            try {
                              await apiClient.request({
                                method: 'DELETE',
                                url: `/banquet-bookings/${booking.id}`,
                                data: { id: booking.id },
                                handlers: {
                                  optimistic: async (ctx: any) => {
                                    await ctx.db.execute(
                                      `DELETE FROM local_banquet_bookings WHERE id=${ctx.request.data.id}`
                                    );
                                  },
                                  onSuccess: async () => { },
                                  onFailure: async () => { },
                                },
                              });
                            } catch (e) {
                              console.error('[SipNDine] Banquet delete error:', e);
                            }
                            setBookings(bookings.filter(b => b.id !== booking.id));
                          }}
                          className="p-2 hover:bg-border rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </button>
                      </div>
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Grid View - Slot-wise */}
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

          {/* Grid - Time Slots and Halls */}
          <div className="overflow-x-auto border border-border rounded-lg">
            <div className="inline-block min-w-full">
              {/* Header Row - Hall Names */}
              <div className="flex bg-card border-b border-border">
                <div className="w-32 flex-shrink-0 border-r border-border p-3 font-semibold text-sm text-foreground bg-muted/50">
                  Time Slot
                </div>
                {banquetHalls.map(hall => (
                  <div key={hall.id} className="flex-1 min-w-56 border-r border-border p-3 font-semibold text-sm text-foreground text-center bg-muted/30">
                    <div className="truncate">{hall.name}</div>
                    <div className="text-xs text-muted-foreground">Capacity: {hall.capacity}</div>
                  </div>
                ))}
              </div>

              {/* Time Slots */}
              {timeSlots.map(slot => (
                <div key={slot.id} className="flex border-b border-border">
                  {/* Slot Name Cell */}
                  <div className="w-32 flex-shrink-0 border-r border-border p-3 text-sm font-medium text-foreground bg-muted/50">
                    <div>{slot.name}</div>
                    <div className="text-xs text-muted-foreground">{slot.startTime} - {slot.endTime}</div>
                  </div>

                  {/* Hall Cells with Bookings */}
                  {banquetHalls.map(hall => {
                    const gridDateStr = `${selectedGridDate.getFullYear()}-${String(selectedGridDate.getMonth() + 1).padStart(2, '0')}-${String(selectedGridDate.getDate()).padStart(2, '0')}`;
                    const hallBookingsOnDate = bookings.filter(b =>
                      b.hallId === hall.id &&
                      b.date === gridDateStr &&
                      b.slot.id === slot.id
                    );

                    const hasBooking = hallBookingsOnDate.length > 0;

                    return (
                      <div
                        key={`${hall.id}-${slot.id}`}
                        className="flex-1 min-w-56 border-r border-border p-3 min-h-24 bg-white hover:bg-muted/50 transition-colors"
                      >
                        {hasBooking ? (
                          <div className="space-y-2">
                            {hallBookingsOnDate.map(booking => (
                              <div key={booking.id} className="bg-primary/20 border border-primary/40 rounded p-2">
                                <div className="flex items-start justify-between">
                                  <div>
                                    <p className="text-xs font-semibold text-primary">{booking.clientName || 'Guest'}</p>
                                    <p className="text-xs text-foreground mt-1">Guests: {booking.minimumGuests}</p>
                                    <p className="text-xs text-foreground">₹{booking.finalPrice.toLocaleString()}</p>
                                  </div>
                                </div>
                                {booking.facilities.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-2">
                                    {booking.facilities.map(fac => {
                                      const facility = availableFacilities.find(f => f.id === fac);
                                      return (
                                        <span key={fac} className="text-xs bg-primary/30 rounded px-1">
                                          {facility?.label.slice(0, 3)}
                                        </span>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setNewBooking({
                                ...newBooking,
                                hallId: hall.id,
                                date: selectedGridDate.toISOString().split('T')[0],
                                slot: slot,
                                facilities: [],
                                additionalServices: [],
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
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Time-Wise Grid View - Time Slots Horizontal, Banquet Halls Vertical */}
      {activeTab === 'slotgrid' && (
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

          {/* Time-Wise Grid - Time Slots Horizontal, Halls Vertical */}
          <div className="overflow-x-auto border border-border rounded-lg">
            <div className="inline-block min-w-full">
              {/* Header Row - Time Slots */}
              <div className="flex bg-card border-b border-border">
                <div className="w-40 flex-shrink-0 border-r border-border p-3 font-semibold text-sm text-foreground bg-muted/50">
                  Banquet Hall
                </div>
                {timeSlots.map(slot => (
                  <div key={slot.id} className="flex-1 min-w-40 border-r border-border p-3 font-semibold text-sm text-foreground text-center bg-muted/30">
                    <div className="truncate">{slot.name}</div>
                    <div className="text-xs text-muted-foreground">{slot.startTime}</div>
                  </div>
                ))}
              </div>

              {/* Hall Rows */}
              {banquetHalls.map(hall => (
                <div key={hall.id} className="flex border-b border-border">
                  {/* Hall Name Cell */}
                  <div className="w-40 flex-shrink-0 border-r border-border p-3 text-sm font-medium text-foreground bg-muted/50">
                    <div className="font-semibold truncate">{hall.name}</div>
                    <div className="text-xs text-muted-foreground">Cap: {hall.capacity}</div>
                  </div>

                  {/* Time Slot Cells with Bookings */}
                  {timeSlots.map(slot => {
                    const gridDateStr = `${selectedGridDate.getFullYear()}-${String(selectedGridDate.getMonth() + 1).padStart(2, '0')}-${String(selectedGridDate.getDate()).padStart(2, '0')}`;
                    const hallBookingsOnDate = bookings.filter(b =>
                      b.hallId === hall.id &&
                      b.date === gridDateStr &&
                      b.slot.id === slot.id
                    );

                    const hasBooking = hallBookingsOnDate.length > 0;

                    return (
                      <div
                        key={`${hall.id}-${slot.id}`}
                        className="flex-1 min-w-40 border-r border-border p-2 min-h-28 bg-white hover:bg-muted/50 transition-colors"
                      >
                        {hasBooking ? (
                          <div className="space-y-1">
                            {hallBookingsOnDate.map(booking => {
                              // Calculate total facility cost
                              const facilityCost = booking.facilities.reduce((sum, fac) => {
                                const facility = availableFacilities.find(f => f.id === fac);
                                return sum + (facility?.price || 0);
                              }, 0);

                              const serviceCost = booking.additionalServices.reduce((sum, service) => sum + service.price, 0);
                              const totalWithFacilities = booking.finalPrice + facilityCost;

                              return (
                                <button
                                  key={booking.id}
                                  onClick={() => handleEditBooking(booking)}
                                  className="bg-primary/20 border border-primary/40 rounded p-1.5 text-xs w-full text-left hover:bg-primary/30 transition-colors"
                                >
                                  <p className="font-semibold text-primary truncate">{booking.clientName || 'Guest'}</p>
                                  <p className="text-foreground">₹{booking.finalPrice.toLocaleString()}</p>
                                  {facilityCost > 0 && (
                                    <p className="text-accent">+₹{facilityCost.toLocaleString()} (Facilities)</p>
                                  )}
                                  {booking.facilities.length > 0 && (
                                    <div className="flex flex-wrap gap-0.5 mt-1">
                                      {booking.facilities.map(fac => {
                                        const facility = availableFacilities.find(f => f.id === fac);
                                        return (
                                          <span key={fac} className="text-xs bg-primary/30 rounded px-0.5 py-0" title={facility?.label}>
                                            {facility?.icon}
                                          </span>
                                        );
                                      })}
                                    </div>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setNewBooking({
                                ...newBooking,
                                hallId: hall.id,
                                date: selectedGridDate.toISOString().split('T')[0],
                                slot: slot,
                                facilities: [],
                                additionalServices: [],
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
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Add Banquet Hall Modal */}
      {isAddHallModalOpen && (
        <Modal
          isOpen={isAddHallModalOpen}
          onClose={() => {
            setIsAddHallModalOpen(false);
            setNewHall({ availableSlots: timeSlots });
          }}
          title="Add Banquet Hall"
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setIsAddHallModalOpen(false);
                  setNewHall({ availableSlots: timeSlots });
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddHall}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Add Hall
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Hall Name</label>
              <input
                type="text"
                value={newHall.name || ''}
                onChange={(e) => setNewHall(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Grand Ballroom"
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Capacity</label>
                <input
                  type="number"
                  min="50"
                  value={newHall.capacity || ''}
                  onChange={(e) => setNewHall(prev => ({ ...prev, capacity: parseInt(e.target.value) }))}
                  placeholder="e.g., 500"
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Base Price Per Plate</label>
                <input
                  type="number"
                  min="0"
                  step="100"
                  value={newHall.basePricePerPlate || ''}
                  onChange={(e) => setNewHall(prev => ({ ...prev, basePricePerPlate: parseFloat(e.target.value) }))}
                  placeholder="e.g., 800"
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Book Banquet Hall Modal */}
      {isBookingModalOpen && (
        <Modal
          isOpen={isBookingModalOpen}
          onClose={() => {
            setIsBookingModalOpen(false);
            setNewBooking({ slot: timeSlots[0], facilities: [], additionalServices: [] });
          }}
          title="Book Banquet Hall"
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setIsBookingModalOpen(false);
                  setNewBooking({ slot: timeSlots[0], facilities: [], additionalServices: [] });
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleBookBanquetHall}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Confirm Booking
              </Button>
            </div>
          }
        >
          <div className="max-h-96 overflow-y-auto space-y-4 pr-2">
            {/* Basic Details */}
            <div className="border-b border-border pb-4">
              <h4 className="font-semibold text-foreground mb-3">Basic Details</h4>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Client Name</label>
                  <input
                    type="text"
                    value={newBooking.clientName || ''}
                    onChange={(e) => setNewBooking(prev => ({ ...prev, clientName: e.target.value }))}
                    placeholder="Client name"
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Banquet Hall</label>
                    <select
                      value={newBooking.hallId || ''}
                      onChange={(e) => setNewBooking(prev => ({ ...prev, hallId: e.target.value }))}
                      className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="">Select Hall</option>
                      {banquetHalls.map(hall => (
                        <option key={hall.id} value={hall.id}>
                          {hall.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Date</label>
                    <input
                      type="date"
                      value={newBooking.date || ''}
                      onChange={(e) => setNewBooking(prev => ({ ...prev, date: e.target.value }))}
                      className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Time Slot</label>
                  <select
                    value={newBooking.slot?.id || ''}
                    onChange={(e) => {
                      const slot = timeSlots.find(s => s.id === e.target.value);
                      setNewBooking(prev => ({ ...prev, slot: slot || timeSlots[0] }));
                    }}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {timeSlots.map(slot => (
                      <option key={slot.id} value={slot.id}>
                        {slot.displayName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Guest & Pricing Details */}
            <div className="border-b border-border pb-4">
              <h4 className="font-semibold text-foreground mb-3">Guest & Pricing Details</h4>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Minimum Guests</label>
                    <input
                      type="number"
                      min="1"
                      value={newBooking.minimumGuests || ''}
                      onChange={(e) => {
                        const guests = parseInt(e.target.value) || 0;
                        const pricePerPlate = newBooking.pricePerPlate || 0;
                        const facilityCost = (newBooking.facilities || []).reduce((sum, fac) => {
                          const f = availableFacilities.find(af => af.id === fac);
                          return sum + (f?.price || 0);
                        }, 0);
                        const serviceCost = (newBooking.additionalServices || []).reduce((sum: number, s: any) => sum + (s.price || 0), 0);
                        setNewBooking(prev => ({
                          ...prev,
                          minimumGuests: guests,
                          finalPrice: (guests * pricePerPlate) + facilityCost + serviceCost,
                        }));
                      }}
                      placeholder="e.g., 250"
                      className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Price Per Plate (₹)</label>
                    <input
                      type="number"
                      min="0"
                      step="50"
                      value={newBooking.pricePerPlate || ''}
                      onChange={(e) => {
                        const price = parseFloat(e.target.value) || 0;
                        const guests = newBooking.minimumGuests || 0;
                        const facilityCost = (newBooking.facilities || []).reduce((sum, fac) => {
                          const f = availableFacilities.find(af => af.id === fac);
                          return sum + (f?.price || 0);
                        }, 0);
                        const serviceCost = (newBooking.additionalServices || []).reduce((sum: number, s: any) => sum + (s.price || 0), 0);
                        setNewBooking(prev => ({
                          ...prev,
                          pricePerPlate: price,
                          finalPrice: (guests * price) + facilityCost + serviceCost,
                        }));
                      }}
                      placeholder="e.g., 800"
                      className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Final Banquet Pricing (₹)</label>
                  <div className="px-3 py-2 bg-muted border border-border rounded-lg text-foreground text-lg font-semibold">
                    ₹{(newBooking.finalPrice || 0).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Food Menu & Facilities */}
            <div className="border-b border-border pb-4">
              <h4 className="font-semibold text-foreground mb-3">Food Menu & Facilities</h4>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Food Menu Notes</label>
                  <textarea
                    value={newBooking.foodMenu || ''}
                    onChange={(e) => setNewBooking(prev => ({ ...prev, foodMenu: e.target.value }))}
                    placeholder="e.g., Continental - 3 course menu with vegetarian options"
                    rows={2}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Facilities Requested</label>
                  <div className="grid grid-cols-2 gap-2">
                    {availableFacilities.map(facility => (
                      <label key={facility.id} className="flex items-center gap-2 cursor-pointer p-2 hover:bg-muted/50 rounded">
                        <input
                          type="checkbox"
                          checked={newBooking.facilities?.includes(facility.id) || false}
                          onChange={(e) => {
                            const facilities = newBooking.facilities || [];
                            if (e.target.checked) {
                              setNewBooking(prev => {
                                const updatedFacilities = [...facilities, facility.id];
                                const facilityCost = updatedFacilities.reduce((sum, fac) => {
                                  const f = availableFacilities.find(af => af.id === fac);
                                  return sum + (f?.price || 0);
                                }, 0);
                                const serviceCost = (prev.additionalServices || []).reduce((sum: number, s: any) => sum + (s.price || 0), 0);
                                const baseCost = (prev.minimumGuests || 0) * (prev.pricePerPlate || 0);
                                return {
                                  ...prev,
                                  facilities: updatedFacilities,
                                  finalPrice: baseCost + facilityCost + serviceCost,
                                };
                              });
                            } else {
                              setNewBooking(prev => {
                                const updatedFacilities = facilities.filter(f => f !== facility.id);
                                const facilityCost = updatedFacilities.reduce((sum, fac) => {
                                  const f = availableFacilities.find(af => af.id === fac);
                                  return sum + (f?.price || 0);
                                }, 0);
                                const serviceCost = (prev.additionalServices || []).reduce((sum: number, s: any) => sum + (s.price || 0), 0);
                                const baseCost = (prev.minimumGuests || 0) * (prev.pricePerPlate || 0);
                                return {
                                  ...prev,
                                  facilities: updatedFacilities,
                                  finalPrice: baseCost + facilityCost + serviceCost,
                                };
                              });
                            }
                          }}
                          className="w-4 h-4 rounded"
                        />
                        <span className="text-sm text-foreground flex-1">{facility.label}</span>
                        <span className="text-xs text-primary font-medium">₹{facility.price.toLocaleString()}</span>
                      </label>
                    ))}
                  </div>
                  {/* Facility Cost Summary */}
                  {(newBooking.facilities || []).length > 0 && (
                    <div className="mt-3 p-2 bg-primary/10 border border-primary/30 rounded">
                      <p className="text-sm text-foreground">
                        <span className="font-medium">Facility Costs: </span>
                        ₹{(newBooking.facilities || []).reduce((sum, fac) => {
                          const facility = availableFacilities.find(f => f.id === fac);
                          return sum + (facility?.price || 0);
                        }, 0).toLocaleString()}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Additional Services */}
            <div className="border-b border-border pb-4">
              <h4 className="font-semibold text-foreground mb-3">Additional Services/Requests</h4>
              <div className="space-y-2">
                {(newBooking.additionalServices || []).map((service, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-muted/50 p-2 rounded">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">{service.name}</p>
                    </div>
                    <p className="text-sm font-medium text-primary">₹{service.price.toLocaleString()}</p>
                    <button
                      onClick={() => {
                        const updated = newBooking.additionalServices?.filter((_, i) => i !== idx) || [];
                        const facilityCost = (newBooking.facilities || []).reduce((sum, fac) => {
                          const f = availableFacilities.find(af => af.id === fac);
                          return sum + (f?.price || 0);
                        }, 0);
                        const serviceCost = updated.reduce((sum: number, s: any) => sum + (s.price || 0), 0);
                        const baseCost = (newBooking.minimumGuests || 0) * (newBooking.pricePerPlate || 0);
                        setNewBooking(prev => ({ ...prev, additionalServices: updated, finalPrice: baseCost + facilityCost + serviceCost }));
                      }}
                      className="text-destructive hover:text-destructive/80"
                    >
                      ×
                    </button>
                  </div>
                ))}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Service name"
                    id="serviceName"
                    className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Price"
                    id="servicePrice"
                    min="0"
                    className="w-24 px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                  />
                  <Button
                    onClick={() => {
                      const nameInput = document.getElementById('serviceName') as HTMLInputElement;
                      const priceInput = document.getElementById('servicePrice') as HTMLInputElement;
                      if (nameInput.value && priceInput.value) {
                        const newService = {
                          id: `S${Date.now()}`,
                          name: nameInput.value,
                          price: parseFloat(priceInput.value),
                        };
                        setNewBooking(prev => {
                          const updatedServices = [...(prev.additionalServices || []), newService];
                          const facilityCost = (prev.facilities || []).reduce((sum, fac) => {
                            const f = availableFacilities.find(af => af.id === fac);
                            return sum + (f?.price || 0);
                          }, 0);
                          const serviceCost = updatedServices.reduce((sum: number, s: any) => sum + (s.price || 0), 0);
                          const baseCost = (prev.minimumGuests || 0) * (prev.pricePerPlate || 0);
                          return {
                            ...prev,
                            additionalServices: updatedServices,
                            finalPrice: baseCost + facilityCost + serviceCost,
                          };
                        });
                        nameInput.value = '';
                        priceInput.value = '';
                      }
                    }}
                    variant="outline"
                    size="sm"
                  >
                    Add
                  </Button>
                </div>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Additional Notes</label>
              <textarea
                value={newBooking.notes || ''}
                onChange={(e) => setNewBooking(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Any special requests or notes"
                rows={2}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
            </div>

            {/* Pricing Breakdown */}
            {newBooking.hallId && newBooking.minimumGuests && (
              <div className="border-t border-border pt-4 mt-4 bg-muted/30 rounded-lg p-4">
                <h4 className="font-semibold text-foreground mb-3">Pricing Breakdown</h4>
                <div className="space-y-2 text-sm">
                  {/* Hall Rent */}
                  <div className="flex justify-between text-foreground">
                    <span>Hall Rent:</span>
                    <span className="font-medium">₹{(banquetHalls.find(h => h.id === newBooking.hallId)?.basePricePerPlate || 0).toLocaleString()}</span>
                  </div>

                  {/* Base Amount (Per Plate) */}
                  <div className="flex justify-between text-foreground">
                    <span>Per Plate Cost × {newBooking.minimumGuests || 0} Guests:</span>
                    <span className="font-medium">₹{((newBooking.pricePerPlate || 0) * (newBooking.minimumGuests || 0)).toLocaleString()}</span>
                  </div>

                  {/* Facilities */}
                  {(newBooking.facilities || []).length > 0 && (
                    <div className="flex justify-between text-foreground border-t border-border pt-2">
                      <span>Facilities:</span>
                      <div className="text-right">
                        {(newBooking.facilities || []).map(fac => {
                          const facility = availableFacilities.find(f => f.id === fac);
                          return (
                            <div key={fac} className="text-xs text-muted-foreground">
                              {facility?.label}: ₹{facility?.price.toLocaleString()}
                            </div>
                          );
                        })}
                        <div className="font-medium text-primary mt-1">
                          Total: ₹{calculateFacilityCosts(newBooking.facilities || []).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Additional Services */}
                  {(newBooking.additionalServices || []).length > 0 && (
                    <div className="flex justify-between text-foreground border-t border-border pt-2">
                      <span>Additional Services:</span>
                      <div className="text-right">
                        {(newBooking.additionalServices || []).map(service => (
                          <div key={service.id} className="text-xs text-muted-foreground">
                            {service.name}: ₹{service.price.toLocaleString()}
                          </div>
                        ))}
                        <div className="font-medium text-accent mt-1">
                          Total: ₹{(newBooking.additionalServices || []).reduce((sum, s) => sum + s.price, 0).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Final Estimated Amount */}
                  <div className="flex justify-between font-bold text-foreground border-t border-border pt-3 mt-3">
                    <span>Final Estimated Amount:</span>
                    <span className="text-lg text-primary">
                      ₹{(newBooking.finalPrice || 0).toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Generate Bill Button */}
                <Button
                  onClick={() => handleGenerateBilling(newBooking as BanquetBooking)}
                  className="w-full mt-4 bg-accent hover:bg-accent/90 text-accent-foreground flex items-center justify-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  Generate Billing
                </Button>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Billing Modal */}
      {isBillingModalOpen && billingData && (
        <Modal
          isOpen={isBillingModalOpen}
          onClose={() => {
            setIsBillingModalOpen(false);
            setBillingData(null);
          }}
          title="Generate Banquet Hall Bill"
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setIsBillingModalOpen(false);
                  setBillingData(null);
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  console.log('[v0] Bill generated:', billingData);
                  setIsBillingModalOpen(false);
                  setBillingData(null);
                }}
                className="bg-primary hover:bg-primary/90 text-primary-foreground flex items-center gap-2"
              >
                <FileText className="w-4 h-4" />
                Generate & Send Bill
              </Button>
            </div>
          }
        >
          <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
            {/* Total Guests */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Total Number of Guests</label>
              <input
                type="number"
                min="1"
                value={billingData.totalGuests || ''}
                onChange={(e) => setBillingData((prev: any) => ({ ...prev, totalGuests: parseInt(e.target.value) || 0 }))}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            {/* Billing Details */}
            <div className="border-b border-border pb-4">
              <h4 className="font-semibold text-foreground mb-3">Billing Details</h4>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Client Name</label>
                  <input
                    type="text"
                    value={billingData.clientName || billingData.booking.clientName || ''}
                    onChange={(e) => setBillingData((prev: any) => ({ ...prev, clientName: e.target.value }))}
                    placeholder="Full name"
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Address</label>
                  <textarea
                    value={billingData.address || ''}
                    onChange={(e) => setBillingData((prev: any) => ({ ...prev, address: e.target.value }))}
                    placeholder="Street, City, State, Zip"
                    rows={2}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Email</label>
                    <input
                      type="email"
                      value={billingData.email || ''}
                      onChange={(e) => setBillingData((prev: any) => ({ ...prev, email: e.target.value }))}
                      placeholder="email@example.com"
                      className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Mobile Number</label>
                    <input
                      type="tel"
                      value={billingData.mobile || ''}
                      onChange={(e) => setBillingData((prev: any) => ({ ...prev, mobile: e.target.value }))}
                      placeholder="+91-1234567890"
                      className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">GST Number</label>
                    <input
                      type="text"
                      value={billingData.gstNumber || ''}
                      onChange={(e) => setBillingData((prev: any) => ({ ...prev, gstNumber: e.target.value }))}
                      placeholder="18AXXXX0000A1Z5"
                      className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Company Name</label>
                    <input
                      type="text"
                      value={billingData.companyName || ''}
                      onChange={(e) => setBillingData((prev: any) => ({ ...prev, companyName: e.target.value }))}
                      placeholder="Company/Individual name"
                      className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Final Amount Calculation */}
            <div className="bg-muted/30 rounded-lg p-3 border border-border">
              <h4 className="font-semibold text-foreground mb-3">Bill Amount Summary</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-foreground">
                  <span>Base Amount (Per Plate):</span>
                  <span>₹{(billingData.booking.pricePerPlate * billingData.totalGuests).toLocaleString()}</span>
                </div>

                {billingData.booking.facilities && billingData.booking.facilities.length > 0 && (
                  <div className="flex justify-between text-foreground">
                    <span>Facilities Charges:</span>
                    <span>₹{calculateFacilityCosts(billingData.booking.facilities).toLocaleString()}</span>
                  </div>
                )}

                {billingData.booking.additionalServices && billingData.booking.additionalServices.length > 0 && (
                  <div className="flex justify-between text-foreground">
                    <span>Additional Services:</span>
                    <span>₹{billingData.booking.additionalServices.reduce((sum: number, s: any) => sum + s.price, 0).toLocaleString()}</span>
                  </div>
                )}

                <div className="flex justify-between font-bold text-foreground border-t border-border pt-2 mt-2">
                  <span>Total Amount (Before Tax):</span>
                  <span className="text-lg text-primary">
                    ₹{(
                      billingData.booking.pricePerPlate * billingData.totalGuests +
                      calculateFacilityCosts(billingData.booking.facilities || []) +
                      (billingData.booking.additionalServices || []).reduce((sum: number, s: any) => sum + s.price, 0)
                    ).toLocaleString()}
                  </span>
                </div>

                {billingData.gstNumber && (
                  <div className="flex justify-between font-semibold text-accent">
                    <span>GST (18%):</span>
                    <span>
                      ₹{(
                        (billingData.booking.pricePerPlate * billingData.totalGuests +
                          calculateFacilityCosts(billingData.booking.facilities || []) +
                          (billingData.booking.additionalServices || []).reduce((sum: number, s: any) => sum + s.price, 0)) * 0.18
                      ).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
