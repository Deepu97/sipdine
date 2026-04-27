'use client';

import { useState } from 'react';
import { ChevronRight, ChevronLeft, Upload, Plus, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';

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
}

interface RoomCustomization {
  roomNumber: string;
  baseRate: number;
  customRate: number;
  newspaper: boolean;
  breakfast: boolean;
  dinner: boolean;
}

export function ReservationWizard({
  isOpen,
  onClose,
  selectedRoomId,
}: {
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

  // Step 2: Guest Details Form
  const [guestForm, setGuestForm] = useState<Partial<Guest>>({
    relation: 'Primary Guest',
  });

  // Step 3: Room Customization
  const [roomRate, setRoomRate] = useState(0);
  const [customRate, setCustomRate] = useState(0);

  const handleNextStep = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const addGuest = () => {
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
        relation: guestForm.relation || 'Primary Guest',
      };
      setGuests([...guests, newGuest]);
      setGuestForm({ relation: 'Primary Guest' });
    }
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

  const completeReservation = () => {
    const reservationData = {
      checkInDate,
      checkOutDate,
      adultCount,
      childrenCount,
      reservationSource,
      guests,
      roomCustomizations,
      createdAt: new Date().toISOString(),
    };
    console.log('[v0] Reservation created:', reservationData);
    onClose();
    setCurrentStep(1);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="New Reservation"
      className="max-w-2xl"
      footer={
        <div className="flex gap-3 justify-between">
          <Button
            variant="outline"
            onClick={currentStep === 1 ? onClose : handlePrevStep}
          >
            {currentStep === 1 ? 'Cancel' : <ChevronLeft className="w-4 h-4 mr-2" />}
            {currentStep === 1 ? 'Cancel' : 'Previous'}
          </Button>
          <div className="text-sm text-muted-foreground">
            Step {currentStep} of 3
          </div>
          <Button
            onClick={currentStep === 3 ? completeReservation : handleNextStep}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
            disabled={
              (currentStep === 1 && (!checkInDate || !checkOutDate)) ||
              (currentStep === 2 && guests.length === 0)
            }
          >
            {currentStep === 3 ? 'Complete Reservation' : 'Next'}
            {currentStep < 3 && <ChevronRight className="w-4 h-4 ml-2" />}
          </Button>
        </div>
      }
    >
      <div className="space-y-6 max-h-[70vh] overflow-y-auto">
        {/* Step 1: Reservation Details */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <div className="p-4 bg-primary/10 border border-primary/20 rounded-lg">
              <p className="text-sm font-medium text-foreground">Step 1: Check-in/out Details</p>
              <p className="text-xs text-muted-foreground">Provide reservation dates and guest count</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Check-in Date
                </label>
                <input
                  type="date"
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Check-out Date
                </label>
                <input
                  type="date"
                  value={checkOutDate}
                  onChange={(e) => setCheckOutDate(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Adult Guests
                </label>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setAdultCount(Math.max(1, adultCount - 1))}
                    className="px-3 py-2 bg-border hover:bg-border/80 rounded text-foreground"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={adultCount}
                    onChange={(e) => setAdultCount(Math.max(1, parseInt(e.target.value) || 1))}
                    className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-foreground text-center focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <button
                    onClick={() => setAdultCount(adultCount + 1)}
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
                    onClick={() => setChildrenCount(Math.max(0, childrenCount - 1))}
                    className="px-3 py-2 bg-border hover:bg-border/80 rounded text-foreground"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={childrenCount}
                    onChange={(e) => setChildrenCount(Math.max(0, parseInt(e.target.value) || 0))}
                    className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-foreground text-center focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <button
                    onClick={() => setChildrenCount(childrenCount + 1)}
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
          </div>
        )}

        {/* Step 2: Guest Details */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <div className="p-4 bg-primary/10 border border-primary/20 rounded-lg">
              <p className="text-sm font-medium text-foreground">Step 2: Guest Information</p>
              <p className="text-xs text-muted-foreground">Capture guest details with ID and photo</p>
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
                  className="w-full bg-primary/20 hover:bg-primary/30 text-primary"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Guest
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
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 3: Room Customization */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <div className="p-4 bg-primary/10 border border-primary/20 rounded-lg">
              <p className="text-sm font-medium text-foreground">Step 3: Room Customization</p>
              <p className="text-xs text-muted-foreground">Customize rates and select preferences</p>
            </div>

            <Card className="p-4">
              <h4 className="text-sm font-semibold text-foreground mb-4">Rate Customization</h4>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    Base Rate per Night
                  </label>
                  <input
                    type="number"
                    value={roomRate}
                    onChange={(e) => setRoomRate(Number(e.target.value))}
                    placeholder="0.00"
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    Custom Rate per Night
                  </label>
                  <input
                    type="number"
                    value={customRate}
                    onChange={(e) => setCustomRate(Number(e.target.value))}
                    placeholder="0.00"
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                {customRate !== roomRate && customRate > 0 && (
                  <div className="p-2 bg-blue-500/10 border border-blue-500/20 rounded text-sm text-blue-400">
                    Discount: ${(roomRate - customRate).toFixed(2)} per night
                  </div>
                )}
              </div>
            </Card>

            <Card className="p-4">
              <h4 className="text-sm font-semibold text-foreground mb-4">Inclusions</h4>
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    defaultChecked
                    className="w-4 h-4 rounded"
                  />
                  <span className="text-sm text-foreground">Breakfast</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded"
                  />
                  <span className="text-sm text-foreground">Dinner</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded"
                  />
                  <span className="text-sm text-foreground">Newspaper</span>
                </label>
              </div>
            </Card>
          </div>
        )}
      </div>
    </Modal>
  );
}
