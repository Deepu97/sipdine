'use client';

import { useState, useEffect } from 'react';
import { ChevronRight, ChevronLeft, Upload, X, Plus, Trash2, AlertCircle, Check } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Modal } from '@/components/ui/modal';
import apiClient from '../../src/api/apiClient';
import { reservationHandlers, reservationGuestHandlers } from '../../src/sync/handlers';

interface RoomSelection {
  roomId: string;
  roomNumber: string;
  roomType: string;
  ratePerNight: number;
  nights: number;
  capacity: number;          // max guests this room can hold
}
interface Guest {
  id: string;
  name: string;
  email: string;
  phone: string;
  idType: string;
  idNumber: string;
  idDocument?: string;
  photo?: string;
  relation: string;
  allotedRoom: string;
}

interface RoomCustomization {
  roomNumber: string;
  baseRate: number;
  customRate: number;
  newspaper: boolean;
  breakfast: boolean;
  dinner: boolean;
}

interface WizardData {
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms: RoomSelection[];
  ratePlan: string;
  promoCode: string;
  promoDiscount: number;
  guestNotes: string;
}

const AVAILABLE_ROOMS = [
  { id: '1', number: '101', type: 'Standard', capacity: 2, baseRate: 150, image: 'Standard Room' },
  { id: '2', number: '102', type: 'Standard', capacity: 2, baseRate: 150, image: 'Standard Room' },
  { id: '3', number: '201', type: 'Deluxe', capacity: 3, baseRate: 250, image: 'Deluxe Room' },
  { id: '4', number: '202', type: 'Deluxe', capacity: 3, baseRate: 250, image: 'Deluxe Room' },
  { id: '5', number: '301', type: 'Suite', capacity: 4, baseRate: 400, image: 'Suite' },
  { id: '6', number: '302', type: 'Suite', capacity: 4, baseRate: 400, image: 'Suite' },
];

const RATE_PLANS = [
  { id: 'standard', name: 'Standard Rate', discount: 0 },
  { id: 'corporate', name: 'Corporate Rate', discount: 10 },
  { id: 'group', name: 'Group Rate', discount: 15 },
  { id: 'weekend', name: 'Weekend Special', discount: 5 },
];

const PROMO_CODES = {
  'SUMMER20': { discount: 20, description: 'Summer 20% Off' },
  'LOYALTY15': { discount: 15, description: 'Loyalty 15% Off' },
  'EARLY10': { discount: 10, description: 'Early Booking 10% Off' },
  'WELCOME5': { discount: 5, description: 'Welcome 5% Off' },
};


export function ReservationWizard({ isOpen, onClose, selectedRoomId, }: {
  isOpen: boolean;
  onClose: () => void;
  selectedRoomId?: number;
}) {
  const [currentStep, setCurrentStep] = useState(1);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
  const [roomCustomizations, setRoomCustomizations] = useState<RoomCustomization[]>([]);

  // Step 1: Reservation Details
  const [checkInDate, setCheckInDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState('');
  const [adultCount, setAdultCount] = useState(1);
  const [childrenCount, setChildrenCount] = useState(0);
  const [reservationSource, setReservationSource] = useState('Direct');

  // Step 5: Guest Details Form
  const [guestForm, setGuestForm] = useState<Partial<Guest>>({
    relation: 'Primary Guest',
  });

  // Step 3: Room Customization
  const [roomRate, setRoomRate] = useState(0);
  const [customRate, setCustomRate] = useState(0);
  const [specialRequests, setSpecialRequests] = useState('');
  const [step, setStep] = useState(1);
  const [data, setData] = useState<WizardData>({
    checkIn: '',
    checkOut: '',
    guests: 1,
    rooms: [],
    ratePlan: 'standard',
    promoCode: '',
    promoDiscount: 0,
    guestNotes: '',
  });


  const [availableRooms, setAvailableRooms] = useState(AVAILABLE_ROOMS);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const result = await apiClient.get('/rooms', {
          strategy: 'cache-first',
          checkLocal: async (db: any) => {
            const res = await db.execute("SELECT * FROM local_rooms WHERE status='vacant_clean' OR status='ready'");
            return res.result || [];
          },
          onServerData: async (db: any, serverData: any) => {
            await db.execute("DELETE FROM local_rooms");
            for (const room of serverData) {
              await db.execute(
                `INSERT INTO local_rooms (id, number, type, floor, status, guest, rate, checkout)
               VALUES (${room.id},'${room.number}','${room.type}',${room.floor},'${room.status}','${room.guest || ''}',${room.rate},'${room.checkout || ''}')`
              );
            }
          },
        });
        if (result.data && result.data.length > 0) {
          // Map DB format to component format
          setAvailableRooms(result.data.map((r: any) => ({
            id: String(r.id),
            number: r.number,
            type: r.type,
            capacity: r.type === 'Suite' ? 4 : r.type === 'Deluxe' ? 3 : 2,
            baseRate: r.rate,
            image: r.type + ' Room',
          })));
        }
        // If no data, keeps the fallback AVAILABLE_ROOMS
      } catch (e) {
        console.log('[SipNDine] Using fallback rooms data');
      }
    };
    fetchRooms();
  }, []);



  const calculateNights = () => {
    if (data.checkIn && data.checkOut) {
      const checkIn = new Date(data.checkIn);
      const checkOut = new Date(data.checkOut);
      return Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    }
    return 0;
  };

  const addRoom = (room: typeof availableRooms[0]) => {
    const nights = calculateNights();
    if (nights > 0) {
      const getRatePlanDiscount = () => {
        const plan = RATE_PLANS.find(p => p.id === data.ratePlan);
        return plan?.discount || 0;
      };

      const baseRate = room.baseRate * (1 - getRatePlanDiscount() / 100);
      const finalRate = baseRate * (1 - data.promoDiscount / 100);

      setData(prev => ({
        ...prev,
        rooms: [...prev.rooms, {
          roomId: room.id,
          roomNumber: room.number,
          roomType: room.type,
          ratePerNight: Math.round(finalRate),
          nights: nights,
          capacity: room.capacity,  // carry capacity forward for occupancy checks
        }]
      }));
    }
  };

  const removeRoom = (roomId: string) => {
    setData(prev => ({
      ...prev,
      rooms: prev.rooms.filter(r => r.roomId !== roomId)
    }));
  };

  const applyPromoCode = (code: string) => {
    if (code in PROMO_CODES) {
      setData(prev => ({
        ...prev,
        promoCode: code,
        promoDiscount: PROMO_CODES[code as keyof typeof PROMO_CODES].discount,
      }));
    }
  };

  const calculateTotal = () => {
    return data.rooms.reduce((sum, room) => sum + (room.ratePerNight * room.nights), 0);
  };

  const calculateTax = () => {
    return Math.round(calculateTotal() * 0.1);
  };

  const calculateGrandTotal = () => {
    return calculateTotal() + calculateTax();
  };

  const isStepValid = () => {
    if (step === 1) return data.checkIn && data.checkOut && data.guests > 0;
    if (step === 2) return data.rooms.length > 0;
    if (step === 3) return true;
    if (step === 4) return true;
    if (step === 5) return true;
    return true;
  };
  const addGuest = () => {
    // Enforce the guest count declared in Step 1
    if (guests.length >= data.guests) return;
    if (guestForm.name && guestForm.email && guestForm.phone) {
      const newGuest: Guest = {
        id: `guest-${Date.now()}`,
        name: guestForm.name || '',
        email: guestForm.email || '',
        phone: guestForm.phone || '',
        idType: guestForm.idType || 'Passport',
        idNumber: guestForm.idNumber || '',
        idDocument: guestForm.idDocument,
        photo: guestForm.photo,
        allotedRoom: '',
        relation: guestForm.relation || 'Primary Guest',
      };
      setGuests([...guests, newGuest]);
      setGuestForm({ relation: 'Primary Guest' });
    }
  };
  const setAllotedRoom = (guestId: string, roomNumber: string) => {
    setGuests(guests.map(guest => {
      if (guest.id === guestId) {
        return { ...guest, allotedRoom: roomNumber };
      }
      return guest;
    }));
  };
  const removeGuest = (id: string) => {
    setGuests(guests.filter((g) => g.id !== id));
  };

  const handleFileUpload = (file: File, type: 'idDocument' | 'photo') => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      setGuestForm({
        ...guestForm,
        [type]: base64,
      });
    };
    reader.readAsDataURL(file);
  };

  // const completeReservation = () => {
  //   const reservationData = {
  //     checkInDate,
  //     checkOutDate,
  //     adultCount,
  //     childrenCount,
  //     reservationSource,
  //     guests,
  //     roomCustomizations,
  //     createdAt: new Date().toISOString(),
  //   };
  //   console.log('[v0] Reservation created:', reservationData);
  //   onClose();
  //   setCurrentStep(1);
  // };


  const completeReservation = async () => {
    const baseReservationId = `RES-${Date.now()}`;
    const nights = calculateNights();
    const grandTotal = calculateGrandTotal();

    // 1. Save one reservation record per room so the room matrix can match
    //    each room by its exact room_number (matrix does strict equality check).
    //    If only 1 room, the rate equals grandTotal; for multiple rooms we
    //    split the total proportionally by each room's rate.
    const totalRoomRate = data.rooms.reduce((sum, r) => sum + r.ratePerNight, 0);

    for (let i = 0; i < data.rooms.length; i++) {
      const room = data.rooms[i];
      // All guests assigned to this room (supports multiple guests sharing one room)
      const roomGuests = guests.filter(g => g.allotedRoom === room.roomNumber);
      const primaryGuest = roomGuests[0] || guests[0];
      // Build a combined name so all sharing guests appear on the reservation record
      const combinedGuestName = roomGuests.length > 0
        ? roomGuests.map(g => g.name).join(' & ')
        : (guests[0]?.name || 'Guest');

      // Proportional rate for this room out of grand total
      const roomShare = totalRoomRate > 0
        ? Math.round((room.ratePerNight / totalRoomRate) * grandTotal)
        : grandTotal;

      const reservationData = {
        // First room keeps the base ID; additional rooms get a suffix
        reservation_id: i === 0 ? baseReservationId : `${baseReservationId}-R${i + 1}`,
        guest_name: combinedGuestName,
        room_number: room.roomNumber,          // ← single room number per record
        check_in: data.checkIn,
        check_out: data.checkOut,
        nights,
        status: 'confirmed',
        vip: 0,
        company_name: '',
        rate: roomShare,
        phone: primaryGuest?.phone || '',
        email: primaryGuest?.email || '',
        special_requests: data.guestNotes || '',
      };

      await apiClient.request({
        method: 'POST',
        url: '/reservations',
        data: reservationData,
        handlers: reservationHandlers.create,
      });
    }

    // 2. Save each guest once, linked to the base reservation_id
    for (const guest of guests) {
      await apiClient.request({
        method: 'POST',
        url: '/reservation-guests',
        data: {
          reservation_id: baseReservationId,
          name: guest.name,
          email: guest.email,
          phone: guest.phone,
          id_type: guest.idType,
          id_number: guest.idNumber,
          id_document: guest.idDocument || '',
          photo: guest.photo || '',
          relation: guest.relation,
          alloted_room: guest.allotedRoom || '',
        },
        handlers: reservationGuestHandlers.create,
      });
    }

    console.log('[SipNDine] Reservation created:', baseReservationId, 'rooms:', data.rooms.length);
    onClose();
    setCurrentStep(1);
  };
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="New Reservation"
      footer={
        <div className="flex justify-between">
          <div className="flex gap-2">
            {step > 1 && (
              <Button variant="outline" onClick={() => setStep(step - 1)}>
                <ChevronLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            {step < 6 && (
              <Button
                onClick={() => setStep(step + 1)}
                disabled={!isStepValid()}
                className="bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-50"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            )}
            {step === 6 && (
              <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={completeReservation}>
                <Check className="w-4 h-4 mr-2" />
                Confirm Reservation
              </Button>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Step Indicator */}
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5, 6].map(s => (
            <div key={s} className={`flex-1 h-2 rounded-full ${s <= step ? 'bg-primary' : 'bg-border'}`} />
          ))}
        </div>

        {/* Step 1: Dates & Guests */}
        {step === 1 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">Step 1: Select Dates & Guests</h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Check-in Date</label>
                <input
                  type="date"
                  value={data.checkIn}
                  onChange={(e) => setData(prev => ({ ...prev, checkIn: e.target.value }))}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Check-out Date</label>
                <input
                  type="date"
                  value={data.checkOut}
                  onChange={(e) => setData(prev => ({ ...prev, checkOut: e.target.value }))}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>


            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Number of Guests</label>
                <input
                  type="number"
                  min="1"
                  value={data.guests}
                  onChange={(e) => {
                    const total = parseInt(e.target.value) || 1;
                    const newAdults = Math.max(0, total - childrenCount);
                    setData(prev => ({ ...prev, guests: total }));
                    setAdultCount(newAdults);
                  }}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Adult Guests
                </label>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const newAdults = Math.max(0, adultCount - 1);
                      const newChildren = Math.max(0, data.guests - newAdults);
                      setAdultCount(newAdults);
                      setChildrenCount(newChildren);
                    }}
                    className="px-3 py-2 bg-border hover:bg-border/80 rounded text-foreground"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={adultCount}
                    onChange={(e) => {
                      const newAdults = Math.max(0, parseInt(e.target.value) || 0);
                      const newChildren = Math.max(0, data.guests - newAdults);
                      setAdultCount(newAdults);
                      setChildrenCount(newChildren);
                    }}
                    className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-foreground text-center focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <button
                    onClick={() => {
                      const newAdults = adultCount + 1;
                      const newChildren = Math.max(0, data.guests - newAdults);
                      setAdultCount(newAdults);
                      setChildrenCount(newChildren);
                    }}
                    className="px-3 py-2 bg-border hover:bg-border/80 rounded text-foreground"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Children
                </label>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const newChildren = Math.max(0, childrenCount - 1);
                      const newAdults = Math.max(0, data.guests - newChildren);
                      setChildrenCount(newChildren);
                      setAdultCount(newAdults);
                    }}
                    className="px-3 py-2 bg-border hover:bg-border/80 rounded text-foreground"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={childrenCount}
                    onChange={(e) => {
                      const newChildren = Math.max(0, parseInt(e.target.value) || 0);
                      const newAdults = Math.max(0, data.guests - newChildren);
                      setChildrenCount(newChildren);
                      setAdultCount(newAdults);
                    }}
                    className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-foreground text-center focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <button
                    onClick={() => {
                      const newChildren = childrenCount + 1;
                      const newAdults = Math.max(0, data.guests - newChildren);
                      setChildrenCount(newChildren);
                      setAdultCount(newAdults);
                    }}
                    className="px-3 py-2 bg-border hover:bg-border/80 rounded text-foreground"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Reservation Source
              </label>
              <select
                value={reservationSource}
                onChange={(e) => setReservationSource(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option>Direct</option>
                <option>Online - Booking.com</option>
                <option>Online - Expedia</option>
                <option>Online - Agoda</option>
                <option>Online - Hotels.com</option>
                <option>Phone Booking</option>
                <option>Walk-in</option>
                <option>Corporate</option>
                <option>Travel Agent</option>
              </select>
            </div>
            {data.checkIn && data.checkOut && (
              <div className="p-3 bg-primary/10 border border-primary/20 rounded-lg">
                <p className="text-sm text-foreground">
                  Selected: <span className="font-semibold">{calculateNights()} nights</span>
                </p>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Select Rooms */}
        {step === 2 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">Step 2: Select Rooms ({data.rooms.length} selected)</h3>

            {/* Available Rooms */}
            <div>
              <p className="text-sm font-medium text-foreground mb-3">Available Rooms</p>
              <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto">
                {availableRooms.map(room => (
                  <div key={room.id} className="p-3 border border-border rounded-lg hover:border-primary/50 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-semibold text-foreground">Room {room.number}</p>
                        <p className="text-xs text-muted-foreground">{room.type}</p>
                      </div>
                      <p className="font-bold text-primary">${room.baseRate}/night</p>
                    </div>
                    <p className="text-xs text-muted-foreground mb-3">Capacity: {room.capacity} guests</p>
                    <Button
                      onClick={() => addRoom(room)}
                      disabled={data.rooms.some(r => r.roomId === room.id)}
                      size="sm"
                      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-50"
                    >
                      <Plus className="w-3 h-3 mr-1" />
                      Add Room
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {/* Selected Rooms */}
            {data.rooms.length > 0 && (
              <div>
                <p className="text-sm font-medium text-foreground mb-3">Selected Rooms</p>
                <div className="space-y-2">
                  {data.rooms.map(room => (
                    <div key={room.roomId} className="p-3 bg-primary/10 border border-primary/20 rounded-lg flex justify-between items-center">
                      <div>
                        <p className="font-semibold text-foreground">Room {room.roomNumber} ({room.roomType})</p>
                        <p className="text-xs text-muted-foreground">${room.ratePerNight}/night × {room.nights} nights</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <p className="font-bold text-primary">${room.ratePerNight * room.nights}</p>
                        <button
                          onClick={() => removeRoom(room.roomId)}
                          className="p-1 hover:bg-red-500/20 rounded transition-colors"
                        >
                          <Trash2 className="w-4 h-4 text-red-400" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Rate Plans & Promo Codes */}
        {step === 3 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">Step 3: Rate Plan & Promo</h3>

            <div>
              <label className="block text-sm font-medium text-foreground mb-3">Select Rate Plan</label>
              <div className="space-y-2">
                {RATE_PLANS.map(plan => (
                  <label key={plan.id} className="flex items-center gap-3 p-3 border border-border rounded-lg hover:border-primary/50 cursor-pointer">
                    <input
                      type="radio"
                      name="ratePlan"
                      value={plan.id}
                      checked={data.ratePlan === plan.id}
                      onChange={(e) => setData(prev => ({ ...prev, ratePlan: e.target.value }))}
                      className="w-4 h-4"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{plan.name}</p>
                      <p className="text-xs text-muted-foreground">{plan.discount}% discount applied</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Promo Code</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter promo code (SUMMER20, LOYALTY15, etc.)"
                  value={data.promoCode}
                  onChange={(e) => setData(prev => ({ ...prev, promoCode: e.target.value.toUpperCase() }))}
                  className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <Button
                  onClick={() => applyPromoCode(data.promoCode)}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  Apply
                </Button>
              </div>
              {data.promoCode && data.promoDiscount > 0 && (
                <div className="mt-2 p-2 bg-green-500/10 border border-green-500/30 rounded text-xs text-green-400">
                  ✓ {data.promoCode} applied: {data.promoDiscount}% discount
                </div>
              )}
            </div>

            {/* Pricing Summary */}
            <div className="p-4 bg-card border border-border rounded-lg space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="text-foreground">${calculateTotal()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tax (10%)</span>
                <span className="text-foreground">${calculateTax()}</span>
              </div>
              <div className="border-t border-border pt-2 flex justify-between">
                <span className="font-semibold text-foreground">Total</span>
                <span className="font-bold text-primary text-lg">${calculateGrandTotal()}</span>
              </div>
            </div>
          </div>
        )}
        {/* Step 4: Guest Notes */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="p-4 bg-primary/10 border border-primary/20 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Step 4: Guest Information</p>
                  <p className="text-xs text-muted-foreground">Capture guest details with ID and photo</p>
                </div>
                {/* Guest slot counter */}
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                  guests.length >= data.guests
                    ? 'bg-red-500/20 text-red-400 border-red-500/30'
                    : 'bg-green-500/20 text-green-400 border-green-500/30'
                }`}>
                  {guests.length} / {data.guests} Guests
                </span>
              </div>
              {guests.length >= data.guests && (
                <p className="text-xs text-red-400 mt-2">
                  ⚠ Guest limit reached. Remove a guest or increase the count in Step 1.
                </p>
              )}
            </div>

            {/* Add Guest Form */}
            <Card className="p-4">
              <h4 className="text-sm font-semibold text-foreground mb-4">Add Guest</h4>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={guestForm.name || ''}
                      onChange={(e) => setGuestForm({ ...guestForm, name: e.target.value })}
                      placeholder="Guest name"
                      className="w-full px-2 py-1 bg-background border border-border rounded text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Relation
                    </label>
                    <select
                      value={guestForm.relation || 'Primary Guest'}
                      onChange={(e) => setGuestForm({ ...guestForm, relation: e.target.value })}
                      className="w-full px-2 py-1 bg-background border border-border rounded text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option>Primary Guest</option>
                      <option>Companion</option>
                      <option>Family Member</option>
                      <option>Child</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={guestForm.email || ''}
                      onChange={(e) => setGuestForm({ ...guestForm, email: e.target.value })}
                      placeholder="Email"
                      className="w-full px-2 py-1 bg-background border border-border rounded text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={guestForm.phone || ''}
                      onChange={(e) => setGuestForm({ ...guestForm, phone: e.target.value })}
                      placeholder="Phone"
                      className="w-full px-2 py-1 bg-background border border-border rounded text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      ID Type
                    </label>
                    <select
                      value={guestForm.idType || 'Passport'}
                      onChange={(e) => setGuestForm({ ...guestForm, idType: e.target.value })}
                      className="w-full px-2 py-1 bg-background border border-border rounded text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option>Passport</option>
                      <option>National ID</option>
                      <option>Driver License</option>
                      <option>Visa</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      ID Number
                    </label>
                    <input
                      type="text"
                      value={guestForm.idNumber || ''}
                      onChange={(e) => setGuestForm({ ...guestForm, idNumber: e.target.value })}
                      placeholder="ID number"
                      className="w-full px-2 py-1 bg-background border border-border rounded text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      ID Document Copy
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer px-2 py-1 bg-background border border-border rounded hover:bg-border/30 transition-colors">
                      <Upload className="w-4 h-4 text-primary" />
                      <span className="text-sm text-muted-foreground">
                        {guestForm.idDocument ? 'Uploaded' : 'Upload'}
                      </span>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={(e) => e.target.files && handleFileUpload(e.target.files[0], 'idDocument')}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Photo
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer px-2 py-1 bg-background border border-border rounded hover:bg-border/30 transition-colors">
                      <Upload className="w-4 h-4 text-primary" />
                      <span className="text-sm text-muted-foreground">
                        {guestForm.photo ? 'Uploaded' : 'Upload'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => e.target.files && handleFileUpload(e.target.files[0], 'photo')}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <Button
                  onClick={addGuest}
                  disabled={guests.length >= data.guests}
                  className="w-full bg-primary/20 hover:bg-primary/30 text-primary disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  {guests.length >= data.guests ? 'Guest Limit Reached' : 'Add Guest'}
                </Button>
              </div>
            </Card>

            {/* Guests List */}
            {guests.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-foreground">Guests Added ({guests.length})</h4>
                {guests.map((guest) => (
                  <div
                    key={guest.id}
                    className="p-3 bg-background border border-border rounded-lg flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">{guest.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {guest.relation} • {guest.idType}: {guest.idNumber}
                      </p>
                    </div>
                    <button
                      onClick={() => removeGuest(guest.id)}
                      className="text-destructive hover:bg-destructive/10 p-2 rounded transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div>

                      {/* <select
                        onChange={(e) => setAllotedRoom(guest.id, e.target.value)}
                        className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option>101</option>
                        <option>102</option>
                      </select> */}

                      <select
                        value={guest.allotedRoom}
                        onChange={(e) => setAllotedRoom(guest.id, e.target.value)}
                        className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="">Select Room</option>
                        {data.rooms.map(r => {
                          // Count guests already assigned to this room (excluding current guest)
                          const occupants = guests.filter(
                            g => g.allotedRoom === r.roomNumber && g.id !== guest.id
                          ).length;
                          const isAtCapacity = occupants >= r.capacity;
                          return (
                            <option
                              key={r.roomId}
                              value={r.roomNumber}
                            >
                              {r.roomNumber} ({r.roomType}) [{occupants}/{r.capacity}{
                                isAtCapacity ? ' FULL' : ''
                              }]
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>)}
        {/* Step 4: Guest Notes */}
        {step === 5 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">Step 5: Additional Notes</h3>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Guest Notes & Special Requests</label>
              <textarea
                value={data.guestNotes}
                onChange={(e) => setData(prev => ({ ...prev, guestNotes: e.target.value }))}
                placeholder="e.g., High floor preference, early check-in request, anniversary celebration..."
                rows={5}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
            </div>

            {/* Final Review */}
            <div className="p-4 bg-card border border-border rounded-lg space-y-3">
              <p className="font-semibold text-foreground">Reservation Summary</p>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Rooms</span>
                  <span className="text-foreground">{data.rooms.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Nights</span>
                  <span className="text-foreground">{calculateNights()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Guests</span>
                  <span className="text-foreground">{data.guests}</span>
                </div>
                <div className="border-t border-border pt-2 flex justify-between font-semibold">
                  <span>Grand Total</span>
                  <span className="text-primary">${calculateGrandTotal()}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Step 6: Confirmation Summary ── */}
        {step === 6 && (() => {
          const nights       = calculateNights();
          const subtotal     = calculateTotal();
          const tax          = calculateTax();
          const grandTotal   = calculateGrandTotal();
          const ratePlan     = RATE_PLANS.find(p => p.id === data.ratePlan);
          const ratePlanDiscount = ratePlan?.discount || 0;
          const ratePlanSavings  = Math.round(data.rooms.reduce((s, r) => s + r.ratePerNight * r.nights, 0) * ratePlanDiscount / (100 - ratePlanDiscount));
          const promoSavings     = data.promoDiscount > 0
            ? Math.round(subtotal * data.promoDiscount / (100 - data.promoDiscount))
            : 0;

          // ── Validation warnings ──────────────────────────────────────
          const warnings: string[] = [];
          if (guests.length === 0)
            warnings.push('No guest information has been added.');
          guests.forEach(g => {
            if (!g.allotedRoom)
              warnings.push(`Guest "${g.name}" has no room assigned.`);
          });
          if (data.rooms.length === 0)
            warnings.push('No rooms have been selected.');
          if (!data.checkIn || !data.checkOut)
            warnings.push('Check-in or check-out date is missing.');
          if (data.checkIn && new Date(data.checkIn) < new Date(new Date().toDateString()))
            warnings.push('Check-in date is in the past.');
          // ── Capacity warnings (per room) ─────────────────────────────
          data.rooms.forEach(room => {
            const occupants = guests.filter(g => g.allotedRoom === room.roomNumber).length;
            if (occupants > room.capacity)
              warnings.push(
                `Room ${room.roomNumber} has ${occupants} guest${occupants > 1 ? 's' : ''} assigned but capacity is ${room.capacity} — over capacity.`
              );
            else if (occupants === room.capacity && occupants > 0)
              warnings.push(
                `Room ${room.roomNumber} is at full capacity (${occupants}/${room.capacity}).`
              );
          });

          // ── Auto-generate preview ID ─────────────────────────────────
          const previewId = `RES-PREVIEW`;

          return (
            <div className="space-y-5">

              {/* Header badge */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-foreground">Step 6: Confirm Reservation</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Review all details carefully before confirming.</p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-500/20 text-green-400 border border-green-500/30">
                  ● Pending Confirmation
                </span>
              </div>

              {/* ── Validation warnings ── */}
              {warnings.length > 0 && (
                <div className="p-3 bg-yellow-500/10 border border-yellow-500/40 rounded-lg space-y-1">
                  <p className="text-xs font-semibold text-yellow-400 mb-1">⚠ Please resolve before confirming</p>
                  {warnings.map((w, i) => (
                    <p key={i} className="text-xs text-yellow-300">• {w}</p>
                  ))}
                </div>
              )}

              {/* ── Section 1: Reservation Meta ── */}
              <div className="p-4 bg-card border border-border rounded-lg">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Reservation Details</p>
                <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Reservation ID</span>
                    <span className="font-mono font-semibold text-primary">{previewId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Source</span>
                    <span className="text-foreground font-medium">{reservationSource}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Rate Plan</span>
                    <span className="text-foreground font-medium">{ratePlan?.name || 'Standard'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Promo Code</span>
                    <span className="text-foreground font-medium">
                      {data.promoCode ? `${data.promoCode} (${data.promoDiscount}% off)` : '—'}
                    </span>
                  </div>
                </div>
              </div>

              {/* ── Section 2: Stay Details ── */}
              <div className="p-4 bg-card border border-border rounded-lg">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Stay</p>
                <div className="grid grid-cols-4 gap-3 text-center text-sm">
                  <div className="p-2 bg-background rounded-lg border border-border">
                    <p className="text-xs text-muted-foreground">Check-in</p>
                    <p className="font-bold text-foreground">{data.checkIn ? new Date(data.checkIn).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}</p>
                  </div>
                  <div className="p-2 bg-background rounded-lg border border-border">
                    <p className="text-xs text-muted-foreground">Check-out</p>
                    <p className="font-bold text-foreground">{data.checkOut ? new Date(data.checkOut).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}</p>
                  </div>
                  <div className="p-2 bg-background rounded-lg border border-border">
                    <p className="text-xs text-muted-foreground">Duration</p>
                    <p className="font-bold text-foreground">{nights} Night{nights !== 1 ? 's' : ''}</p>
                  </div>
                  <div className="p-2 bg-background rounded-lg border border-border">
                    <p className="text-xs text-muted-foreground">Guests</p>
                    <p className="font-bold text-foreground">{adultCount}A {childrenCount > 0 ? `/ ${childrenCount}C` : ''}</p>
                  </div>
                </div>
              </div>

              {/* ── Section 3: Rooms ── */}
              <div className="p-4 bg-card border border-border rounded-lg">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Rooms ({data.rooms.length})</p>
                <div className="space-y-2">
                  {data.rooms.map(room => {
                    const assignedGuest = guests.find(g => g.allotedRoom === room.roomNumber);
                    return (
                      <div key={room.roomId} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                        <div className="flex items-center gap-3">
                          <span className="px-2 py-0.5 bg-primary/20 text-primary text-xs font-bold rounded">
                            {room.roomNumber}
                          </span>
                          <span className="text-sm text-foreground">{room.roomType}</span>
                          {assignedGuest && (
                            <span className="text-xs text-muted-foreground">→ {assignedGuest.name}</span>
                          )}
                          {!assignedGuest && (
                            <span className="text-xs text-yellow-400">→ No guest assigned</span>
                          )}
                        </div>
                        <span className="text-sm font-semibold text-foreground">
                          ${room.ratePerNight}/night × {room.nights}n = <span className="text-primary">${room.ratePerNight * room.nights}</span>
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ── Section 4: Guest Roster ── */}
              {guests.length > 0 && (
                <div className="p-4 bg-card border border-border rounded-lg">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Guest Roster ({guests.length})</p>
                  <div className="space-y-2">
                    {guests.map((guest, idx) => (
                      <div key={guest.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0">
                            {idx + 1}
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-foreground">{guest.name}</p>
                            <p className="text-xs text-muted-foreground">{guest.relation} • {guest.idType}: {guest.idNumber || '—'}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          {guest.allotedRoom
                            ? <span className="px-2 py-0.5 bg-primary/20 text-primary text-xs font-bold rounded">Room {guest.allotedRoom}</span>
                            : <span className="px-2 py-0.5 bg-yellow-500/20 text-yellow-400 text-xs font-semibold rounded">No Room</span>
                          }
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ── Section 5: Financial Breakdown ── */}
              <div className="p-4 bg-card border border-border rounded-lg">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Financial Breakdown</p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Room Subtotal</span>
                    <span className="text-foreground">${subtotal + ratePlanSavings + promoSavings}</span>
                  </div>
                  {ratePlanDiscount > 0 && (
                    <div className="flex justify-between text-green-400">
                      <span>{ratePlan?.name} ({ratePlanDiscount}% off)</span>
                      <span>− ${ratePlanSavings}</span>
                    </div>
                  )}
                  {data.promoDiscount > 0 && (
                    <div className="flex justify-between text-green-400">
                      <span>Promo: {data.promoCode} ({data.promoDiscount}% off)</span>
                      <span>− ${promoSavings}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">After Discounts</span>
                    <span className="text-foreground">${subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tax (10%)</span>
                    <span className="text-foreground">${tax}</span>
                  </div>
                  <div className="border-t border-border pt-2 flex justify-between items-center">
                    <span className="font-bold text-foreground text-base">Grand Total</span>
                    <span className="font-bold text-primary text-xl">${grandTotal}</span>
                  </div>
                </div>
              </div>

              {/* ── Section 6: Special Requests ── */}
              {data.guestNotes && (
                <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Special Requests / Notes</p>
                  <p className="text-sm text-foreground whitespace-pre-wrap">{data.guestNotes}</p>
                </div>
              )}

              {/* ── Final confirmation note ── */}
              <div className="p-3 bg-background border border-border rounded-lg">
                <p className="text-xs text-muted-foreground text-center">
                  By clicking <span className="font-semibold text-foreground">Confirm Reservation</span>, this booking will be saved locally and queued for server sync.
                </p>
              </div>

            </div>
          );
        })()}
      </div>
    </Modal>
  );
}
