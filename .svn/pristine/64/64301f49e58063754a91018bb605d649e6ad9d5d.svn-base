'use client';

import { useState, useEffect } from 'react';
import apiClient from '../../src/api/apiClient';
import { reservationHandlers } from '../../src/sync/handlers';
import { ChevronLeft, ChevronRight, Phone, Mail, Clock, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Modal } from '@/components/ui/modal';

interface Arrival {
  reservationId: string;
  guestName: string;
  roomNumber: string;
  arrivalDate: Date;
  nights: number;
  vip: boolean;
  companyName: string;
  status: 'reserved' | 'checked_in';
  phone: string;
  email: string;
  specialRequests: string;
}

interface CheckedInGuest {
  reservationId: string;
  guestName: string;
  roomNumber: string;
  checkInDate: Date;
  checkOutDate: Date;
  balance: number;
  status: 'checked_in' | 'ready_checkout';
  nights: number;
  totalCharges: number;
}

interface Invoice {
  invoiceId: string;
  reservationId: string;
  guestName: string;
  roomCharges: number;
  restaurantCharges: number;
  taxes: number;
  total: number;
  createdAt: Date;
}

export function CheckInCheckoutDashboard() {
  const [activeTab, setActiveTab] = useState<'arrivals' | 'checkout'>('arrivals');
  const [selectedDate, setSelectedDate] = useState(new Date(2026, 2, 15));
  const [selectedArrival, setSelectedArrival] = useState<Arrival | null>(null);
  const [selectedGuest, setSelectedGuest] = useState<CheckedInGuest | null>(null);

  // Modals
  const [isCheckInWizardOpen, setIsCheckInWizardOpen] = useState(false);
  const [isExpressCheckInOpen, setIsExpressCheckInOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isExpressCheckoutOpen, setIsExpressCheckoutOpen] = useState(false);
  const [isLateCheckoutOpen, setIsLateCheckoutOpen] = useState(false);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);

  // Check-in wizard state
  const [checkInStep, setCheckInStep] = useState(1);
  const [signatureImage, setSignatureImage] = useState<string | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);

  // // Sample data
  // const arrivals: Arrival[] = [
  //   {
  //     reservationId: 'RES001',
  //     guestName: 'John Smith',
  //     roomNumber: '101',
  //     arrivalDate: new Date(2026, 2, 15),
  //     nights: 4,
  //     vip: false,
  //     companyName: 'Acme Corp',
  //     status: 'reserved',
  //     phone: '+1 (555) 123-4567',
  //     email: 'john@acme.com',
  //     specialRequests: 'High floor preferred, early check-in requested',
  //   },
  //   {
  //     reservationId: 'RES002',
  //     guestName: 'Sarah Johnson',
  //     roomNumber: '202',
  //     arrivalDate: new Date(2026, 2, 15),
  //     nights: 3,
  //     vip: true,
  //     companyName: 'Tech Industries',
  //     status: 'reserved',
  //     phone: '+1 (555) 234-5678',
  //     email: 'sarah@tech.com',
  //     specialRequests: 'Suite preferred, celebration package',
  //   },
  //   {
  //     reservationId: 'RES003',
  //     guestName: 'Michael Chen',
  //     roomNumber: '301',
  //     arrivalDate: new Date(2026, 2, 15),
  //     nights: 2,
  //     vip: false,
  //     companyName: 'Global Finance',
  //     status: 'checked_in',
  //     phone: '+1 (555) 345-6789',
  //     email: 'michael@finance.com',
  //     specialRequests: 'None',
  //   },
  // ];


  const [arrivals, setArrivals] = useState<Arrival[]>([]);

  useEffect(() => {
    const fetchArrivals = async () => {
      try {
        const result = await apiClient.get('/reservations/arrivals', {
          strategy: 'cache-first',
          checkLocal: async (db: any) => {
            const res = await db.execute("SELECT * FROM local_reservations WHERE status='confirmed' OR status='reserved' OR status='checked_in'");
            return res.result || [];
          },
          onServerData: async () => { },
        });
        if (result.data && result.data.length > 0) {
          setArrivals(result.data.map((r: any) => ({
            reservationId: r.reservation_id || `RES-${r.id}`,
            guestName: r.guest_name || 'Guest',
            roomNumber: String(r.room_number || ''),
            arrivalDate: new Date(r.check_in || Date.now()),
            nights: r.nights || 1,
            vip: r.vip === 1,
            companyName: r.company_name || '',
            status: r.status === 'checked_in' ? 'checked_in' : 'reserved',
            phone: r.phone || '',
            email: r.email || '',
            specialRequests: r.special_requests || '',
          })));
        }
      } catch (e) {
        console.log('[SipNDine] No arrivals data');
      }
    };
    fetchArrivals();
  }, []);


  // const checkedInGuests: CheckedInGuest[] = [
  //   {
  //     reservationId: 'RES003',
  //     guestName: 'Michael Chen',
  //     roomNumber: '301',
  //     checkInDate: new Date(2026, 2, 14),
  //     checkOutDate: new Date(2026, 2, 16),
  //     balance: 0,
  //     status: 'checked_in',
  //     nights: 2,
  //     totalCharges: 380,
  //   },
  //   {
  //     reservationId: 'RES004',
  //     guestName: 'Emily Wilson',
  //     roomNumber: '105',
  //     checkInDate: new Date(2026, 2, 13),
  //     checkOutDate: new Date(2026, 2, 17),
  //     balance: 150,
  //     status: 'ready_checkout',
  //     nights: 4,
  //     totalCharges: 920,
  //   },
  // ];


  const [checkedInGuests, setCheckedInGuests] = useState<CheckedInGuest[]>([]);

  useEffect(() => {
    const fetchCheckedIn = async () => {
      try {
        const result = await apiClient.get('/reservations/checked-in', {
          strategy: 'cache-first',
          checkLocal: async (db: any) => {
            const res = await db.execute("SELECT * FROM local_reservations WHERE status='checked_in'");
            return res.result || [];
          },
          onServerData: async () => { },
        });
        if (result.data && result.data.length > 0) {
          setCheckedInGuests(result.data.map((r: any) => ({
            reservationId: r.reservation_id || `RES-${r.id}`,
            guestName: r.guest_name || 'Guest',
            roomNumber: String(r.room_number || ''),
            checkInDate: new Date(r.check_in || Date.now()),
            checkOutDate: new Date(r.check_out || Date.now()),
            balance: 0,
            status: 'checked_in' as const,
            nights: r.nights || 1,
            totalCharges: r.rate || 0,
          })));
        }
      } catch (e) {
        console.log('[SipNDine] No checked-in guests');
      }
    };
    fetchCheckedIn();
  }, []);


  const handlePreviousDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 1);
    setSelectedDate(newDate);
  };

  const handleNextDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 1);
    setSelectedDate(newDate);
  };

  const handleCheckoutGuest = async (guest: CheckedInGuest) => {
    try {
      await apiClient.request({
        method: 'PUT',
        url: '/reservations/status',
        data: {
          reservation_id: guest.reservationId,
          status: 'checked_out',
          previousStatus: guest.status,
        },
        handlers: reservationHandlers.updateStatus,
      });

      // Update UI state
      setCheckedInGuests(checkedInGuests.filter(g => g.reservationId !== guest.reservationId));
      setIsCheckoutOpen(false);
      setIsExpressCheckoutOpen(false);
      setSelectedGuest(null);
    } catch (e) {
      console.error('Checkout failed', e);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card p-4">
        <h1 className="text-2xl font-bold text-foreground mb-4">Check-In / Check-Out</h1>

        {/* Date Navigation */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={handlePreviousDay}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm font-semibold text-foreground min-w-40 text-center">
              {selectedDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </span>
            <Button variant="outline" size="sm" onClick={handleNextDay}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-border rounded-lg p-1">
            <Button
              onClick={() => setActiveTab('arrivals')}
              variant={activeTab === 'arrivals' ? 'default' : 'outline'}
              size="sm"
              className="text-sm"
            >
              Arrivals
            </Button>
            <Button
              onClick={() => setActiveTab('checkout')}
              variant={activeTab === 'checkout' ? 'default' : 'outline'}
              size="sm"
              className="text-sm"
            >
              Checkouts
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4">
        {activeTab === 'arrivals' && (
          <div className="space-y-3">
            {arrivals.map((arrival) => (
              <Card
                key={arrival.reservationId}
                className={`p-4 border ${arrival.vip ? 'border-amber-500 bg-amber-500/5' : 'border-border'}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-foreground text-lg">{arrival.guestName}</h3>
                      {arrival.vip && (
                        <span className="px-2 py-0.5 bg-amber-500/20 text-amber-400 text-xs font-bold rounded">VIP</span>
                      )}
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${arrival.status === 'checked_in'
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-blue-500/20 text-blue-400'
                        }`}>
                        {arrival.status === 'checked_in' ? 'Checked In' : 'Reserved'}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{arrival.companyName}</p>
                    <div className="flex items-center gap-4 mt-2 text-sm">
                      <div>
                        <span className="text-muted-foreground">Room:</span>
                        <span className="font-semibold text-foreground ml-2">{arrival.roomNumber}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Nights:</span>
                        <span className="font-semibold text-foreground ml-2">{arrival.nights}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                      <Phone className="w-3 h-3" />
                      {arrival.phone}
                      <Mail className="w-3 h-3 ml-2" />
                      {arrival.email}
                    </div>
                    {arrival.specialRequests && (
                      <p className="text-xs text-amber-400 mt-2 italic">Special: {arrival.specialRequests}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        setSelectedArrival(arrival);
                        setCheckInStep(1);
                        setIsCheckInWizardOpen(true);
                      }}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground"
                    >
                      Check In
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedArrival(arrival);
                        setIsExpressCheckInOpen(true);
                      }}
                    >
                      Express
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
            {arrivals.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No arrivals scheduled for this date</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'checkout' && (
          <div className="space-y-3">
            {checkedInGuests.map((guest) => (
              <Card key={guest.reservationId} className="p-4 border-border">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-foreground text-lg">{guest.guestName}</h3>
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${guest.status === 'ready_checkout'
                        ? 'bg-yellow-500/20 text-yellow-400'
                        : 'bg-green-500/20 text-green-400'
                        }`}>
                        {guest.status === 'ready_checkout' ? 'Ready Checkout' : 'Checked In'}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-sm flex-wrap">
                      <div>
                        <span className="text-muted-foreground">Room:</span>
                        <span className="font-semibold text-foreground ml-2">{guest.roomNumber}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Check-in:</span>
                        <span className="font-semibold text-foreground ml-2">
                          {guest.checkInDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Check-out:</span>
                        <span className="font-semibold text-foreground ml-2">
                          {guest.checkOutDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Balance:</span>
                        <span className={`font-semibold ml-2 ${guest.balance > 0 ? 'text-red-400' : 'text-green-400'}`}>
                          ${guest.balance}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        setSelectedGuest(guest);
                        setIsCheckoutOpen(true);
                      }}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground"
                    >
                      Checkout
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedGuest(guest);
                        setIsExpressCheckoutOpen(true);
                      }}
                    >
                      Express
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedGuest(guest);
                        setIsLateCheckoutOpen(true);
                      }}
                    >
                      <Clock className="w-3 h-3 mr-1" />
                      Late
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
            {checkedInGuests.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No guests to check out</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Check-In Wizard Modal */}
      {isCheckInWizardOpen && selectedArrival && (
        // <CheckInWizardModal
        //   isOpen={isCheckInWizardOpen}
        //   onClose={() => {
        //     setIsCheckInWizardOpen(false);
        //     setCheckInStep(1);
        //     setSelectedArrival(null);
        //   }}

        <CheckInWizardModal
          isOpen={isCheckInWizardOpen}
          onClose={async () => {
            // Update reservation status if completing check-in (step 6)
            if (checkInStep === 6 && selectedArrival) {
              await apiClient.request({
                method: 'PUT',
                url: '/reservations/status',
                data: {
                  reservation_id: selectedArrival.reservationId,
                  status: 'checked_in',
                  previousStatus: selectedArrival.status,
                },
                handlers: reservationHandlers.updateStatus,
              });
            }
            setIsCheckInWizardOpen(false);
            setCheckInStep(1);
            setSelectedArrival(null);
          }}
          arrival={selectedArrival}
          currentStep={checkInStep}
          onStepChange={setCheckInStep}
          onSignature={setSignatureImage}
          onRoomSelect={setSelectedRoom}
        />
      )}

      {/* Express Check-In Modal */}
      {isExpressCheckInOpen && selectedArrival && (
        <Modal
          isOpen={isExpressCheckInOpen}
          onClose={() => {
            setIsExpressCheckInOpen(false);
            setSelectedArrival(null);
          }}
          title="Express Check-In"
          footer={
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setIsExpressCheckInOpen(false)}>
                Cancel
              </Button>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                Complete Check-In
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
              <div className="flex items-start gap-2">
                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-foreground">Express Check-In (No Registration Required)</p>
                  <p className="text-sm text-muted-foreground mt-1">Guest skips digital registration and ID capture. Key card will be automatically encoded.</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-background border border-border rounded">
                <p className="text-sm text-muted-foreground">Guest Name</p>
                <p className="font-semibold text-foreground">{selectedArrival.guestName}</p>
              </div>
              <div className="p-3 bg-background border border-border rounded">
                <p className="text-sm text-muted-foreground">Room Number</p>
                <p className="font-semibold text-foreground">{selectedArrival.roomNumber}</p>
              </div>
              <div className="p-3 bg-background border border-border rounded">
                <p className="text-sm text-muted-foreground">Confirm Room Assignment?</p>
                <p className="text-xs text-muted-foreground mt-1">Room will be marked as occupied and key card will be encoded.</p>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Checkout Modal */}
      {isCheckoutOpen && selectedGuest && (
        <CheckoutModal
          isOpen={isCheckoutOpen}
          onClose={() => {
            setIsCheckoutOpen(false);
            setSelectedGuest(null);
          }}
          guest={selectedGuest}
          onViewInvoice={() => {
            setIsCheckoutOpen(false);
            setIsInvoiceOpen(true);
          }}
          onCompleteCheckout={() => handleCheckoutGuest(selectedGuest)}
        />
      )}

      {/* Express Checkout Modal */}
      {isExpressCheckoutOpen && selectedGuest && (
        <Modal
          isOpen={isExpressCheckoutOpen}
          onClose={() => {
            setIsExpressCheckoutOpen(false);
            setSelectedGuest(null);
          }}
          title="Express Checkout"
          footer={
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setIsExpressCheckoutOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => selectedGuest && handleCheckoutGuest(selectedGuest)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Process Checkout
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
              <div className="flex items-start gap-2">
                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-muted-foreground">Invoice will be automatically generated and sent to guest email</p>
              </div>
            </div>

            <div className="p-3 bg-background border border-border rounded">
              <p className="text-sm text-muted-foreground">Total Charges</p>
              <p className="font-bold text-foreground text-xl">${selectedGuest.totalCharges}</p>
            </div>
            <div className="p-3 bg-background border border-border rounded">
              <p className="text-sm text-muted-foreground">Balance</p>
              <p className={`font-bold text-lg ${selectedGuest.balance > 0 ? 'text-red-400' : 'text-green-400'}`}>
                ${selectedGuest.balance}
              </p>
            </div>
          </div>
        </Modal>
      )}

      {/* Late Checkout Modal */}
      {isLateCheckoutOpen && selectedGuest && (
        <Modal
          isOpen={isLateCheckoutOpen}
          onClose={() => {
            setIsLateCheckoutOpen(false);
            setSelectedGuest(null);
          }}
          title="Late Checkout"
          footer={
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setIsLateCheckoutOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => handleCheckoutGuest(selectedGuest)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Approve Late Checkout
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-foreground">Late Checkout Fee Applicable</p>
                  <p className="text-xs text-muted-foreground mt-1">Standard checkout is 11:00 AM. Additional charges will apply.</p>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Checkout Time</label>
              <select className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                <option>1:00 PM (+$50)</option>
                <option>3:00 PM (+$75)</option>
                <option>5:00 PM (+$100)</option>
              </select>
            </div>

            <div className="p-3 bg-background border border-border rounded">
              <p className="text-sm text-muted-foreground">Original Total</p>
              <p className="font-semibold text-foreground">${selectedGuest.totalCharges}</p>
            </div>
            <div className="p-3 bg-background border border-border rounded border-2 border-amber-500">
              <p className="text-sm text-muted-foreground">New Total with Late Fee</p>
              <p className="font-bold text-amber-400 text-lg">${selectedGuest.totalCharges + 50}</p>
            </div>
          </div>
        </Modal>
      )}

      {/* Invoice Modal */}
      {isInvoiceOpen && selectedGuest && (
        <Modal
          isOpen={isInvoiceOpen}
          onClose={() => setIsInvoiceOpen(false)}
          title={`Invoice - ${selectedGuest.guestName}`}
          footer={
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setIsInvoiceOpen(false)}>
                Close
              </Button>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                Print
              </Button>
              <Button variant="outline">
                Email
              </Button>
            </div>
          }
        >
          <div className="space-y-4 text-sm">
            <div className="border-b border-border pb-4">
              <h3 className="font-bold text-foreground">{selectedGuest.guestName}</h3>
              <p className="text-xs text-muted-foreground">Room {selectedGuest.roomNumber}</p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Room Charges ({selectedGuest.nights} nights)</span>
                <span className="font-semibold text-foreground">$800</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Restaurant & Bar</span>
                <span className="font-semibold text-foreground">$120</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Taxes (10%)</span>
                <span className="font-semibold text-foreground">$92</span>
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <div className="flex justify-between text-base font-bold">
                <span className="text-foreground">Total</span>
                <span className="text-primary">${selectedGuest.totalCharges}</span>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// Check-In Wizard Modal Component
function CheckInWizardModal({
  isOpen,
  onClose,
  arrival,
  currentStep,
  onStepChange,
  onSignature,
  onRoomSelect,
}: {
  isOpen: boolean;
  onClose: () => void;
  arrival: Arrival;
  currentStep: number;
  onStepChange: (step: number) => void;
  onSignature: (image: string) => void;
  onRoomSelect: (room: string) => void;
}) {
  const steps = [
    'Confirm Details',
    'Registration',
    'ID Capture',
    'Room Assignment',
    'Key Card',
    'Success',
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Check-In Wizard - Step ${currentStep} of 6: ${steps[currentStep - 1]}`}
      footer={
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => {
              if (currentStep > 1) {
                onStepChange(currentStep - 1);
              } else {
                onClose();
              }
            }}
          >
            {currentStep === 1 ? 'Cancel' : 'Back'}
          </Button>
          <Button
            onClick={() => {
              if (currentStep < 6) {
                onStepChange(currentStep + 1);
              } else {
                onClose();
              }
            }}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            {currentStep === 6 ? 'Complete' : 'Next'}
          </Button>
        </div>
      }
    >
      {/* Step 1: Confirm Details */}
      {currentStep === 1 && (
        <div className="space-y-4">
          <div className="flex gap-4 py-2">
            {steps.map((step, idx) => (
              <div
                key={idx}
                className={`flex-1 py-2 px-2 rounded text-xs font-semibold text-center ${idx + 1 === currentStep
                  ? 'bg-primary text-primary-foreground'
                  : idx + 1 < currentStep
                    ? 'bg-green-500/20 text-green-400'
                    : 'bg-border text-muted-foreground'
                  }`}
              >
                {idx + 1}
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <div className="p-3 bg-background border border-border rounded">
              <p className="text-xs text-muted-foreground">Guest Name</p>
              <p className="font-semibold text-foreground">{arrival.guestName}</p>
            </div>
            <div className="p-3 bg-background border border-border rounded">
              <p className="text-xs text-muted-foreground">Room Number</p>
              <p className="font-semibold text-foreground">{arrival.roomNumber}</p>
            </div>
            <div className="p-3 bg-background border border-border rounded">
              <p className="text-xs text-muted-foreground">Nights</p>
              <p className="font-semibold text-foreground">{arrival.nights}</p>
            </div>
            <div className="p-3 bg-background border border-border rounded">
              <p className="text-xs text-muted-foreground">Company</p>
              <p className="font-semibold text-foreground">{arrival.companyName}</p>
            </div>
            {arrival.specialRequests && (
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded">
                <p className="text-xs text-amber-400 font-semibold">Special Requests</p>
                <p className="text-sm text-foreground mt-1">{arrival.specialRequests}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Step 2: Digital Registration */}
      {currentStep === 2 && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">Please sign below to confirm guest registration:</p>
          <div className="border-2 border-dashed border-border rounded-lg p-4 bg-background text-center">
            <p className="text-sm text-muted-foreground">Signature Canvas</p>
            <p className="text-xs text-muted-foreground mt-2">(In production, this would be an interactive canvas)</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Guest Email</label>
            <input type="email" placeholder={arrival.email} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
        </div>
      )}

      {/* Step 3: ID Capture */}
      {currentStep === 3 && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">Capture government-issued ID (front and back)</p>
          <div className="grid grid-cols-2 gap-4">
            <div className="border-2 border-dashed border-border rounded-lg p-6 bg-background text-center">
              <p className="text-sm text-muted-foreground">Front Side</p>
              <input type="file" accept="image/*" className="mt-3" />
            </div>
            <div className="border-2 border-dashed border-border rounded-lg p-6 bg-background text-center">
              <p className="text-sm text-muted-foreground">Back Side</p>
              <input type="file" accept="image/*" className="mt-3" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">ID Type</label>
            <select className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
              <option>Passport</option>
              <option>Driver's License</option>
              <option>National ID</option>
              <option>Visa</option>
            </select>
          </div>
        </div>
      )}

      {/* Step 4: Room Assignment */}
      {currentStep === 4 && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">Room {arrival.roomNumber} confirmed. Additional options:</p>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" className="text-left">
              <div>
                <p className="font-semibold text-sm">High Floor</p>
                <p className="text-xs text-muted-foreground">+$0</p>
              </div>
            </Button>
            <Button variant="outline" className="text-left">
              <div>
                <p className="font-semibold text-sm">City View</p>
                <p className="text-xs text-muted-foreground">+$25</p>
              </div>
            </Button>
            <Button variant="outline" className="text-left">
              <div>
                <p className="font-semibold text-sm">Late Checkout</p>
                <p className="text-xs text-muted-foreground">+$50</p>
              </div>
            </Button>
            <Button variant="outline" className="text-left">
              <div>
                <p className="font-semibold text-sm">Extra Bed</p>
                <p className="text-xs text-muted-foreground">+$30</p>
              </div>
            </Button>
          </div>
        </div>
      )}

      {/* Step 5: Key Card Encoding */}
      {currentStep === 5 && (
        <div className="space-y-4">
          <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
            <div className="flex items-start gap-2">
              <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-green-400 font-semibold">Key Card Encoding in Progress</p>
            </div>
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center p-3 bg-background border border-border rounded">
              <span className="text-muted-foreground">Room Access</span>
              <CheckCircle className="w-4 h-4 text-green-400" />
            </div>
            <div className="flex justify-between items-center p-3 bg-background border border-border rounded">
              <span className="text-muted-foreground">Gym Access</span>
              <CheckCircle className="w-4 h-4 text-green-400" />
            </div>
            <div className="flex justify-between items-center p-3 bg-background border border-border rounded">
              <span className="text-muted-foreground">Parking Access</span>
              <CheckCircle className="w-4 h-4 text-green-400" />
            </div>
          </div>
        </div>
      )}

      {/* Step 6: Success */}
      {currentStep === 6 && (
        <div className="text-center space-y-4 py-4">
          <CheckCircle className="w-16 h-16 text-green-400 mx-auto" />
          <div>
            <h3 className="font-bold text-foreground text-lg">Check-In Complete!</h3>
            <p className="text-sm text-muted-foreground mt-1">{arrival.guestName} is now checked into {arrival.roomNumber}</p>
          </div>
          <div className="space-y-2 text-sm">
            <p className="text-muted-foreground">Welcome message sent to: {arrival.email}</p>
            <p className="text-muted-foreground">Key card ready for pickup at front desk</p>
          </div>
        </div>
      )}
    </Modal>
  );
}

// Checkout Modal Component
function CheckoutModal({
  isOpen,
  onClose,
  guest,
  onViewInvoice,
  onCompleteCheckout,
}: {
  isOpen: boolean;
  onClose: () => void;
  guest: CheckedInGuest;
  onViewInvoice: () => void;
  onCompleteCheckout: () => void;
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Standard Checkout"
      footer={
        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="outline" onClick={onViewInvoice}>
            View Invoice
          </Button>
          <Button
            onClick={onCompleteCheckout}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            Complete Checkout
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-foreground">Final Checkout Confirmation</p>
              <p className="text-xs text-muted-foreground mt-1">Please review all charges before processing.</p>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between p-3 bg-background border border-border rounded">
            <span className="text-muted-foreground">Room Charges</span>
            <span className="font-semibold text-foreground">$800</span>
          </div>
          <div className="flex justify-between p-3 bg-background border border-border rounded">
            <span className="text-muted-foreground">Additional Charges</span>
            <span className="font-semibold text-foreground">$120</span>
          </div>
          <div className="flex justify-between p-3 bg-background border border-border rounded">
            <span className="text-muted-foreground">Taxes</span>
            <span className="font-semibold text-foreground">$92</span>
          </div>
        </div>

        <div className="border-t border-border pt-4">
          <div className="flex justify-between items-center p-3 bg-primary/10 border border-primary/30 rounded">
            <span className="font-semibold text-foreground">Total Amount Due</span>
            <span className="text-xl font-bold text-primary">${guest.totalCharges}</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Payment Method</label>
          <select className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
            <option>Credit Card (on file)</option>
            <option>Cash</option>
            <option>Check</option>
            <option>Bank Transfer</option>
          </select>
        </div>
      </div>
    </Modal>
  );
}
