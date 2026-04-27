'use client';

import { useState } from 'react';
import { AlertCircle, CheckCircle, Clock, Wrench, Home } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface Room {
  id: number;
  number: string;
  type: string;
  status: 'Vacant' | 'Dirty' | 'Cleaning' | 'Inspection Pending' | 'Maintenance Required' | 'Ready for Sale';
  guest?: string;
  checkOut?: string;
  lastStatusChange?: string;
}

interface RoomStatusManagerProps {
  rooms?: Room[];
}

const statusConfig = {
  'Vacant': {
    color: 'bg-slate-500/20 text-slate-400',
    icon: Home,
    description: 'Room is empty and ready for inspection or checkout process',
  },
  'Dirty': {
    color: 'bg-red-500/20 text-red-400',
    icon: AlertCircle,
    description: 'Room needs cleaning after guest checkout',
  },
  'Cleaning': {
    color: 'bg-amber-500/20 text-amber-400',
    icon: Wrench,
    description: 'Housekeeping is actively cleaning the room',
  },
  'Inspection Pending': {
    color: 'bg-blue-500/20 text-blue-400',
    icon: Clock,
    description: 'Waiting for housekeeping supervisor inspection',
  },
  'Maintenance Required': {
    color: 'bg-orange-500/20 text-orange-400',
    icon: AlertCircle,
    description: 'Room needs maintenance/repairs before availability',
  },
  'Ready for Sale': {
    color: 'bg-emerald-500/20 text-emerald-400',
    icon: CheckCircle,
    description: 'Room is clean and ready to sell',
  },
};

export function RoomStatusManager({ rooms = [] }: RoomStatusManagerProps) {
  const [selectedRoom, setSelectedRoom] = useState<number | null>(null);
  const [roomStatuses, setRoomStatuses] = useState<Record<number, Room['status']>>({});

  const sampleRooms: Room[] = rooms.length > 0 ? rooms : Array.from({ length: 12 }, (_, i) => {
    const id = i + 1;
    const statuses: Array<Room['status']> = [
      'Vacant',
      'Dirty',
      'Cleaning',
      'Inspection Pending',
      'Ready for Sale',
      'Maintenance Required',
    ];
    return {
      id,
      number: String(100 + id).padStart(3, '0'),
      type: id % 5 === 0 ? 'Suite' : id % 3 === 0 ? 'Double' : 'Single',
      status: statuses[id % statuses.length],
      lastStatusChange: `2024-02-${String((id % 28) + 1).padStart(2, '0')} 2:30 PM`,
    };
  });

  const handleStatusChange = (roomId: number, newStatus: Room['status']) => {
    setRoomStatuses({ ...roomStatuses, [roomId]: newStatus });
    console.log('[v0] Room status changed:', { roomId, newStatus });
  };

  const getCurrentStatus = (roomId: number, defaultStatus: Room['status']): Room['status'] => {
    return roomStatuses[roomId] || defaultStatus;
  };

  const statusTransitions: Record<Room['status'], Room['status'][]> = {
    'Vacant': ['Dirty', 'Inspection Pending', 'Ready for Sale'],
    'Dirty': ['Cleaning', 'Maintenance Required'],
    'Cleaning': ['Inspection Pending'],
    'Inspection Pending': ['Ready for Sale', 'Maintenance Required'],
    'Maintenance Required': ['Cleaning'],
    'Ready for Sale': ['Vacant'],
  };

  return (
    <div className="space-y-6">
      {/* Status Legend */}
      <Card className="p-4 bg-background border border-border">
        <h3 className="text-sm font-semibold text-foreground mb-3">Room Status Workflow</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {Object.entries(statusConfig).map(([status, config]) => {
            const Icon = config.icon;
            return (
              <div key={status} className="flex flex-col items-center text-center">
                <div className={`p-2 rounded-lg ${config.color} mb-2`}>
                  <Icon className="w-4 h-4" />
                </div>
                <p className="text-xs font-medium text-foreground">{status}</p>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Room Grid */}
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-4">Room Status Management</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {sampleRooms.map((room) => {
            const currentStatus = getCurrentStatus(room.id, room.status);
            const config = statusConfig[currentStatus as keyof typeof statusConfig];
            const Icon = config?.icon;
            const availableTransitions = statusTransitions[currentStatus] || [];

            return (
              <div
                key={room.id}
                onClick={() => setSelectedRoom(selectedRoom === room.id ? null : room.id)}
                className="p-4 bg-background border border-border rounded-lg hover:border-primary/50 transition-all cursor-pointer"
              >
                {/* Room Header */}
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-lg font-bold text-foreground">Room {room.number}</p>
                    <p className="text-xs text-muted-foreground">{room.type}</p>
                  </div>
                  {Icon && <Icon className={`w-5 h-5 ${config?.color || 'text-muted-foreground'}`} />}
                </div>

                {/* Current Status */}
                <div className={`p-2 rounded text-center mb-3 ${config?.color || 'bg-slate-500/20 text-slate-400'} text-xs font-semibold`}>
                  {currentStatus}
                </div>

                {/* Status Last Changed */}
                <p className="text-xs text-muted-foreground mb-3">
                  Changed: {room.lastStatusChange}
                </p>

                {/* Expand Detail */}
                {selectedRoom === room.id && (
                  <div className="mt-3 space-y-3 border-t border-border/30 pt-3">
                    <div>
                      <p className="text-xs font-medium text-foreground mb-2">Change Status To:</p>
                      <div className="space-y-2">
                        {availableTransitions.map((nextStatus) => (
                          <button
                            key={nextStatus}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStatusChange(room.id, nextStatus);
                            }}
                            className="w-full text-left px-2 py-1 text-xs bg-border/50 hover:bg-primary/20 text-foreground rounded transition-colors"
                          >
                            → {nextStatus}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 text-xs bg-transparent"
                        onClick={(e) => {
                          e.stopPropagation();
                          console.log('[v0] Viewing room details:', room.number);
                        }}
                      >
                        View Details
                      </Button>
                      <Button
                        size="sm"
                        className="flex-1 text-xs bg-primary hover:bg-primary/90"
                        onClick={(e) => {
                          e.stopPropagation();
                          console.log('[v0] Assigning housekeeping for room:', room.number);
                        }}
                      >
                        Assign
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Status Summary */}
      <Card className="p-4 bg-background border border-border">
        <h3 className="text-sm font-semibold text-foreground mb-3">Status Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          {Object.entries(statusConfig).map(([status]) => {
            const count = sampleRooms.filter(
              (r) => getCurrentStatus(r.id, r.status) === status
            ).length;
            return (
              <div key={status} className="text-center">
                <p className="text-lg font-bold text-foreground">{count}</p>
                <p className="text-xs text-muted-foreground">{status}</p>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
