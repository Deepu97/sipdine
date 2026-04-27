'use client';

import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';

export function RoomShiftModal({
  isOpen,
  onClose,
  currentRoom,
  guestName,
}: {
  isOpen: boolean;
  onClose: () => void;
  currentRoom: string;
  guestName: string;
}) {
  const [selectedRoom, setSelectedRoom] = useState('');
  const [shiftReason, setShiftReason] = useState('');
  const [notes, setNotes] = useState('');

  const availableRooms = [
    { number: '101', type: 'Single', rate: 100 },
    { number: '102', type: 'Double', rate: 150 },
    { number: '103', type: 'Suite', rate: 250 },
    { number: '104', type: 'Double', rate: 150 },
    { number: '105', type: 'Single', rate: 100 },
    { number: '201', type: 'Double', rate: 150 },
    { number: '202', type: 'Suite', rate: 250 },
    { number: '203', type: 'Single', rate: 100 },
  ];

  const handleShiftRoom = () => {
    if (selectedRoom && shiftReason) {
      const shiftData = {
        fromRoom: currentRoom,
        toRoom: selectedRoom,
        guestName,
        reason: shiftReason,
        notes,
        shiftedAt: new Date().toISOString(),
      };
      console.log('[v0] Room shifted:', shiftData);
      onClose();
      setSelectedRoom('');
      setShiftReason('');
      setNotes('');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Shift Room - ${guestName}`}
      footer={
        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleShiftRoom}
            disabled={!selectedRoom || !shiftReason}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            Confirm Shift
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Current Room */}
        <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
          <p className="text-xs text-muted-foreground mb-1">Current Room</p>
          <p className="text-lg font-bold text-foreground">{currentRoom}</p>
        </div>

        {/* Available Rooms */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-3">
            Select New Room
          </label>
          <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
            {availableRooms
              .filter((room) => room.number !== currentRoom)
              .map((room) => (
                <button
                  key={room.number}
                  onClick={() => setSelectedRoom(room.number)}
                  className={`p-3 rounded-lg border transition-all ${
                    selectedRoom === room.number
                      ? 'bg-primary/20 border-primary text-foreground'
                      : 'bg-background border-border hover:border-primary/50 text-foreground'
                  }`}
                >
                  <div className="text-sm font-semibold">{room.number}</div>
                  <div className="text-xs text-muted-foreground">{room.type}</div>
                  <div className="text-xs text-primary font-medium">${room.rate}/night</div>
                </button>
              ))}
          </div>
        </div>

        {/* Shift Visualization */}
        {selectedRoom && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">{currentRoom}</span>
            <ArrowRight className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-bold text-emerald-400">{selectedRoom}</span>
          </div>
        )}

        {/* Shift Reason */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Reason for Shifting *
          </label>
          <select
            value={shiftReason}
            onChange={(e) => setShiftReason(e.target.value)}
            className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">Select reason</option>
            <option value="fault-ac">Fault in AC</option>
            <option value="fault-plumbing">Fault in Plumbing</option>
            <option value="fault-electricity">Fault in Electricity</option>
            <option value="noise">Excessive Noise</option>
            <option value="room-upgrade">Room Upgrade</option>
            <option value="room-downgrade">Room Downgrade</option>
            <option value="guest-request">Guest Request</option>
            <option value="overbooking">Overbooking</option>
            <option value="other">Other</option>
          </select>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Additional Notes
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add any additional notes about the room shift..."
            className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            rows={4}
          />
        </div>

        {/* Compensation */}
        <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
          <p className="text-xs text-amber-400 font-medium">
            Note: Consider guest compensation or credit based on the reason for shift.
          </p>
        </div>
      </div>
    </Modal>
  );
}
