'use client';

import { useState } from 'react';
import { Plus, X, CheckCircle, AlertCircle, Camera, Clock, User } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface InspectionItem {
  id: string;
  name: string;
  completed: boolean;
  notes?: string;
  photoUrl?: string;
}

interface LostFoundItem {
  id: string;
  description: string;
  category: 'Clothes' | 'Electronics' | 'Documents' | 'Jewelry' | 'Other';
  found: boolean;
  photoUrl?: string;
  location: string;
  roomNumber: string;
  datFound: string;
  status: 'Stored' | 'Returned' | 'Shipped' | 'Disposed';
  storageLoc?: string;
}

interface DamageItem {
  id: string;
  item: string;
  quantity: number;
  estimatedCost: number;
  category: string;
  photoUrl?: string;
  notes?: string;
  approved: boolean;
  requiresApproval: boolean;
}

const defaultChecklist: InspectionItem[] = [
  { id: '1', name: 'Room cleanliness verification', completed: false },
  { id: '2', name: 'Minibar stock check', completed: false },
  { id: '3', name: 'Linen & towel count', completed: false },
  { id: '4', name: 'Electronics/devices status', completed: false },
  { id: '5', name: 'Furniture damage check', completed: false },
  { id: '6', name: 'Bathroom amenities check', completed: false },
];

export function InspectionLostFound() {
  const [activeTab, setActiveTab] = useState<'inspection' | 'lostfound' | 'damage'>('inspection');
  const [roomNumber, setRoomNumber] = useState('101');
  const [staffName, setStaffName] = useState('');
  const [timestamp, setTimestamp] = useState(new Date().toISOString().split('T')[0]);

  // Inspection State
  const [checklist, setChecklist] = useState<InspectionItem[]>(defaultChecklist);
  const [inspectionNotes, setInspectionNotes] = useState('');

  // Lost & Found State
  const [lostFoundItems, setLostFoundItems] = useState<LostFoundItem[]>([
    {
      id: '1',
      description: 'Black leather wallet with cards',
      category: 'Jewelry',
      found: true,
      location: 'Bedside table',
      roomNumber: '101',
      datFound: '2024-02-04',
      status: 'Stored',
      storageLoc: 'Safe Box A-1',
    },
  ]);
  const [newItem, setNewItem] = useState<Partial<LostFoundItem>>({});

  // Damage State
  const [damageItems, setDamageItems] = useState<DamageItem[]>([
    {
      id: '1',
      item: 'Bath towel',
      quantity: 2,
      estimatedCost: 50,
      category: 'Linen',
      photoUrl: '',
      notes: 'Missing from bathroom',
      approved: false,
      requiresApproval: false,
    },
  ]);
  const [newDamage, setNewDamage] = useState<Partial<DamageItem>>({});

  const toggleChecklistItem = (id: string) => {
    setChecklist(
      checklist.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
    );
  };

  const addLostFoundItem = () => {
    if (newItem.description) {
      setLostFoundItems([
        ...lostFoundItems,
        {
          id: Date.now().toString(),
          description: newItem.description || '',
          category: newItem.category || 'Other',
          found: newItem.found ?? true,
          location: newItem.location || '',
          roomNumber: roomNumber,
          datFound: new Date().toISOString().split('T')[0],
          status: 'Stored',
        },
      ]);
      setNewItem({});
      console.log('[v0] Lost/Found item added:', newItem);
    }
  };

  const addDamageItem = () => {
    if (newDamage.item) {
      setDamageItems([
        ...damageItems,
        {
          id: Date.now().toString(),
          item: newDamage.item || '',
          quantity: newDamage.quantity || 1,
          estimatedCost: newDamage.estimatedCost || 0,
          category: newDamage.category || 'Other',
          notes: newDamage.notes || '',
          approved: false,
          requiresApproval: (newDamage.estimatedCost || 0) > 500,
        },
      ]);
      setNewDamage({});
      console.log('[v0] Damage item added:', newDamage);
    }
  };

  const updateLostFoundStatus = (id: string, newStatus: LostFoundItem['status']) => {
    setLostFoundItems(
      lostFoundItems.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );
  };

  const approveDamage = (id: string) => {
    setDamageItems(
      damageItems.map((item) => (item.id === id ? { ...item, approved: true } : item))
    );
  };

  const handleSubmitInspection = () => {
    const payload = {
      roomNumber,
      staffName,
      timestamp,
      checklist,
      notes: inspectionNotes,
      completionPercentage: (checklist.filter((i) => i.completed).length / checklist.length) * 100,
    };
    console.log('[v0] Inspection submitted:', payload);
    alert('Inspection submitted successfully');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-4 bg-background border border-border">
        <div className="grid grid-cols-4 gap-4">
          <div>
            <label className="text-xs text-muted-foreground">Room Number</label>
            <input
              type="text"
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
              className="w-full px-3 py-2 bg-card border border-border rounded text-foreground text-sm mt-1"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Staff Name</label>
            <input
              type="text"
              value={staffName}
              onChange={(e) => setStaffName(e.target.value)}
              className="w-full px-3 py-2 bg-card border border-border rounded text-foreground text-sm mt-1"
              placeholder="Your name"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Date</label>
            <input
              type="date"
              value={timestamp}
              onChange={(e) => setTimestamp(e.target.value)}
              className="w-full px-3 py-2 bg-card border border-border rounded text-foreground text-sm mt-1"
            />
          </div>
          <div className="flex items-end">
            <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground text-sm">
              <Clock className="w-4 h-4 mr-2" />
              Start Inspection
            </Button>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-border">
        {[
          { id: 'inspection', label: 'Room Inspection', icon: CheckCircle },
          { id: 'lostfound', label: 'Lost & Found', icon: AlertCircle },
          { id: 'damage', label: 'Damage Report', icon: AlertCircle },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id as any)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === id
                ? 'text-primary border-primary'
                : 'text-muted-foreground border-transparent hover:text-foreground'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Inspection Tab */}
      {activeTab === 'inspection' && (
        <div className="space-y-4">
          <Card className="p-4 bg-background border border-border">
            <h3 className="text-sm font-semibold text-foreground mb-4">Inspection Checklist</h3>
            <div className="space-y-2">
              {checklist.map((item) => (
                <div
                  key={item.id}
                  onClick={() => toggleChecklistItem(item.id)}
                  className="p-3 bg-card border border-border rounded-lg hover:bg-border/30 cursor-pointer transition-colors flex items-center gap-3"
                >
                  <div
                    className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                      item.completed
                        ? 'bg-emerald-500 border-emerald-500'
                        : 'border-border hover:border-primary'
                    }`}
                  >
                    {item.completed && <CheckCircle className="w-4 h-4 text-card" />}
                  </div>
                  <span className="text-sm text-foreground">{item.name}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-4 bg-background border border-border">
            <h3 className="text-sm font-semibold text-foreground mb-3">Inspection Notes</h3>
            <textarea
              value={inspectionNotes}
              onChange={(e) => setInspectionNotes(e.target.value)}
              placeholder="Add any additional notes or observations..."
              className="w-full px-3 py-2 bg-card border border-border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              rows={4}
            />
          </Card>

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setChecklist(defaultChecklist)}>
              Reset
            </Button>
            <Button
              onClick={handleSubmitInspection}
              className="flex-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Submit Inspection
            </Button>
          </div>
        </div>
      )}

      {/* Lost & Found Tab */}
      {activeTab === 'lostfound' && (
        <div className="space-y-4">
          {/* Add New Item */}
          <Card className="p-4 bg-background border border-border">
            <h3 className="text-sm font-semibold text-foreground mb-4">Log Lost/Found Item</h3>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Item description"
                value={newItem.description || ''}
                onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                className="w-full px-3 py-2 bg-card border border-border rounded-lg text-foreground text-sm"
              />
              <select
                value={newItem.category || 'Other'}
                onChange={(e) => setNewItem({ ...newItem, category: e.target.value as any })}
                className="w-full px-3 py-2 bg-card border border-border rounded-lg text-foreground text-sm"
              >
                <option>Clothes</option>
                <option>Electronics</option>
                <option>Documents</option>
                <option>Jewelry</option>
                <option>Other</option>
              </select>
              <input
                type="text"
                placeholder="Location found"
                value={newItem.location || ''}
                onChange={(e) => setNewItem({ ...newItem, location: e.target.value })}
                className="w-full px-3 py-2 bg-card border border-border rounded-lg text-foreground text-sm"
              />
              <Button
                onClick={addLostFoundItem}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground text-sm"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Item
              </Button>
            </div>
          </Card>

          {/* Items List */}
          <div className="space-y-3">
            {lostFoundItems.map((item) => (
              <Card key={item.id} className="p-4 bg-background border border-border">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-medium text-foreground">{item.description}</p>
                    <p className="text-xs text-muted-foreground">{item.category} - Found at {item.location}</p>
                  </div>
                  <select
                    value={item.status}
                    onChange={(e) => updateLostFoundStatus(item.id, e.target.value as any)}
                    className="px-2 py-1 bg-card border border-border rounded text-foreground text-xs"
                  >
                    <option>Stored</option>
                    <option>Returned</option>
                    <option>Shipped</option>
                    <option>Disposed</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  <span className="px-2 py-1 bg-border/30 rounded text-xs text-foreground">
                    Room {item.roomNumber}
                  </span>
                  <span className="px-2 py-1 bg-border/30 rounded text-xs text-foreground">
                    {item.datFound}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Damage Report Tab */}
      {activeTab === 'damage' && (
        <div className="space-y-4">
          {/* Add Damage */}
          <Card className="p-4 bg-background border border-border">
            <h3 className="text-sm font-semibold text-foreground mb-4">Report Damage/Loss</h3>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Item name"
                value={newDamage.item || ''}
                onChange={(e) => setNewDamage({ ...newDamage, item: e.target.value })}
                className="w-full px-3 py-2 bg-card border border-border rounded-lg text-foreground text-sm"
              />
              <div className="grid grid-cols-3 gap-3">
                <input
                  type="number"
                  placeholder="Quantity"
                  value={newDamage.quantity || 1}
                  onChange={(e) => setNewDamage({ ...newDamage, quantity: parseInt(e.target.value) })}
                  className="px-3 py-2 bg-card border border-border rounded-lg text-foreground text-sm"
                />
                <input
                  type="number"
                  placeholder="Est. Cost"
                  value={newDamage.estimatedCost || 0}
                  onChange={(e) => setNewDamage({ ...newDamage, estimatedCost: parseFloat(e.target.value) })}
                  className="px-3 py-2 bg-card border border-border rounded-lg text-foreground text-sm"
                />
                <select
                  value={newDamage.category || 'Other'}
                  onChange={(e) => setNewDamage({ ...newDamage, category: e.target.value })}
                  className="px-3 py-2 bg-card border border-border rounded-lg text-foreground text-sm"
                >
                  <option>Linen</option>
                  <option>Electronics</option>
                  <option>Decor</option>
                  <option>Other</option>
                </select>
              </div>
              <textarea
                placeholder="Notes..."
                value={newDamage.notes || ''}
                onChange={(e) => setNewDamage({ ...newDamage, notes: e.target.value })}
                className="w-full px-3 py-2 bg-card border border-border rounded-lg text-foreground text-sm"
                rows={2}
              />
              <Button
                onClick={addDamageItem}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground text-sm"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Damage
              </Button>
            </div>
          </Card>

          {/* Damage List */}
          <div className="space-y-3">
            {damageItems.map((item) => (
              <Card
                key={item.id}
                className={`p-4 bg-background border ${item.approved ? 'border-emerald-500/30' : 'border-border'}`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-medium text-foreground">{item.item}</p>
                    <p className="text-xs text-muted-foreground">
                      Qty: {item.quantity} | ${item.estimatedCost}
                    </p>
                  </div>
                  {item.requiresApproval && (
                    <Button
                      size="sm"
                      onClick={() => approveDamage(item.id)}
                      className={`text-xs ${
                        item.approved ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                      }`}
                    >
                      {item.approved ? 'Approved' : 'Approve'}
                    </Button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{item.notes}</p>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
