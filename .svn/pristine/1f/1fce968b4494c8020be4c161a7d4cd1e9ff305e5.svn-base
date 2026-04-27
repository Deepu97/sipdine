'use client';

import { useState } from 'react';
import { Plus, Trash2, Edit2, ChefHat, Clock, DollarSign } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  notes?: string;
}

interface Order {
  id: string;
  type: 'table' | 'room';
  number: string;
  guestName?: string;
  status: 'Open' | 'Preparing' | 'Served' | 'Closed';
  items: OrderItem[];
  createdAt: string;
  total: number;
}

const menuItems = [
  { id: '1', name: 'Burger', category: 'Mains', price: 12.99 },
  { id: '2', name: 'Pizza', category: 'Mains', price: 14.99 },
  { id: '3', name: 'Salad', category: 'Starters', price: 8.99 },
  { id: '4', name: 'Fries', category: 'Sides', price: 4.99 },
  { id: '5', name: 'Coffee', category: 'Drinks', price: 3.99 },
  { id: '6', name: 'Juice', category: 'Drinks', price: 4.99 },
  { id: '7', name: 'Dessert', category: 'Desserts', price: 6.99 },
  { id: '8', name: 'Ice Cream', category: 'Desserts', price: 5.99 },
];

export function LivePOSGrid() {
  const [orders, setOrders] = useState<Order[]>([
    {
      id: '1',
      type: 'table',
      number: '1',
      status: 'Open',
      items: [{ id: '1', name: 'Burger', quantity: 2, price: 12.99 }],
      createdAt: new Date().toLocaleTimeString(),
      total: 25.98,
    },
    {
      id: '2',
      type: 'room',
      number: '101',
      guestName: 'John Smith',
      status: 'Preparing',
      items: [
        { id: '2', name: 'Pizza', quantity: 1, price: 14.99 },
        { id: '5', name: 'Coffee', quantity: 2, price: 3.99 },
      ],
      createdAt: new Date().toLocaleTimeString(),
      total: 22.97,
    },
  ]);
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [newItemQuantity, setNewItemQuantity] = useState<Record<string, number>>({});
  const [filterType, setFilterType] = useState<'all' | 'table' | 'room'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredOrders = orders.filter((order) => {
    if (filterType !== 'all' && order.type !== filterType) return false;
    if (searchTerm && !order.number.includes(searchTerm)) return false;
    return true;
  });

  const addItemToOrder = (orderId: string, menuItem: typeof menuItems[0]) => {
    setOrders(
      orders.map((order) => {
        if (order.id === orderId) {
          const existingItem = order.items.find((item) => item.name === menuItem.name);
          if (existingItem) {
            return {
              ...order,
              items: order.items.map((item) =>
                item.name === menuItem.name ? { ...item, quantity: item.quantity + 1 } : item
              ),
              total: order.total + menuItem.price,
            };
          } else {
            return {
              ...order,
              items: [
                ...order.items,
                { id: menuItem.id, name: menuItem.name, quantity: 1, price: menuItem.price },
              ],
              total: order.total + menuItem.price,
            };
          }
        }
        return order;
      })
    );
  };

  const removeItemFromOrder = (orderId: string, itemId: string) => {
    setOrders(
      orders.map((order) => {
        if (order.id === orderId) {
          const item = order.items.find((i) => i.id === itemId);
          const newItems = order.items.filter((i) => i.id !== itemId);
          const newTotal = item ? order.total - item.price * item.quantity : order.total;
          return { ...order, items: newItems, total: newTotal };
        }
        return order;
      })
    );
  };

  const updateOrderStatus = (orderId: string, newStatus: Order['status']) => {
    setOrders(orders.map((order) => (order.id === orderId ? { ...order, status: newStatus } : order)));
    console.log('[v0] Order status updated:', { orderId, newStatus });
  };

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'Open':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'Preparing':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'Served':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'Closed':
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Live Orders Grid</h2>
          <p className="text-sm text-muted-foreground">Manage all restaurant tables and room orders in real-time</p>
        </div>

        {/* Controls */}
        <div className="flex gap-4 flex-wrap">
          <div className="flex gap-2">
            {[
              { id: 'all', label: 'All Orders' },
              { id: 'table', label: 'Tables' },
              { id: 'room', label: 'Rooms' },
            ].map((filter) => (
              <Button
                key={filter.id}
                onClick={() => setFilterType(filter.id as any)}
                variant={filterType === filter.id ? 'default' : 'outline'}
                className="text-sm"
              >
                {filter.label}
              </Button>
            ))}
          </div>
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Search table/room number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 bg-card border border-border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>
      </div>

      {/* Orders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredOrders.map((order) => (
          <Card
            key={order.id}
            onClick={() => setSelectedOrder(selectedOrder === order.id ? null : order.id)}
            className="p-4 bg-background border border-border cursor-pointer hover:border-primary/50 transition-all"
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-lg font-bold text-foreground">
                  {order.type === 'table' ? `Table ${order.number}` : `Room ${order.number}`}
                </p>
                {order.guestName && (
                  <p className="text-xs text-muted-foreground">{order.guestName}</p>
                )}
              </div>
              <div className={`px-2 py-1 rounded text-xs font-semibold border ${getStatusColor(order.status)}`}>
                {order.status}
              </div>
            </div>

            {/* Items */}
            <div className="space-y-1 mb-3 pb-3 border-b border-border/30">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-xs">
                  <span className="text-foreground">
                    {item.quantity}x {item.name}
                  </span>
                  <span className="text-muted-foreground">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold text-foreground">Total:</p>
              <p className="text-lg font-bold text-primary">${order.total.toFixed(2)}</p>
            </div>

            {/* Status Change */}
            {selectedOrder === order.id && (
              <div className="mb-3 pb-3 border-b border-border/30 space-y-2">
                <p className="text-xs font-medium text-foreground">Change Status:</p>
                <div className="grid grid-cols-2 gap-2">
                  {['Open', 'Preparing', 'Served', 'Closed'].map((status) => (
                    <button
                      key={status}
                      onClick={(e) => {
                        e.stopPropagation();
                        updateOrderStatus(order.id, status as Order['status']);
                      }}
                      className={`px-2 py-1 text-xs rounded transition-colors ${
                        order.status === status
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-border/50 text-foreground hover:bg-border'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2">
              {order.status !== 'Closed' && (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 text-xs bg-transparent"
                    onClick={(e) => {
                      e.stopPropagation();
                      console.log('[v0] Editing order:', order.id);
                    }}
                  >
                    <Edit2 className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1 text-xs bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400"
                    onClick={(e) => {
                      e.stopPropagation();
                      updateOrderStatus(order.id, 'Closed');
                    }}
                  >
                    Close Order
                  </Button>
                </>
              )}
              {order.status === 'Closed' && (
                <Button
                  size="sm"
                  className="w-full text-xs"
                  onClick={(e) => {
                    e.stopPropagation();
                    console.log('[v0] Processing payment:', order.id);
                  }}
                >
                  <DollarSign className="w-3 h-3 mr-1" />
                  Collect Payment
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Quick Menu */}
      {selectedOrder && (
        <Card className="p-4 bg-background border border-border">
          <h3 className="text-sm font-semibold text-foreground mb-3">Add Items to Order</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => addItemToOrder(selectedOrder, item)}
                className="p-2 bg-card border border-border rounded-lg hover:border-primary text-left transition-colors"
              >
                <p className="text-xs font-medium text-foreground">{item.name}</p>
                <p className="text-xs text-muted-foreground">${item.price}</p>
              </button>
            ))}
          </div>
        </Card>
      )}

      {/* Statistics */}
      <Card className="p-4 bg-background border border-border">
        <h3 className="text-sm font-semibold text-foreground mb-3">Order Summary</h3>
        <div className="grid grid-cols-4 gap-4">
          <div>
            <p className="text-2xl font-bold text-foreground">{orders.length}</p>
            <p className="text-xs text-muted-foreground">Total Orders</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-blue-400">{orders.filter((o) => o.status === 'Open').length}</p>
            <p className="text-xs text-muted-foreground">Open</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-amber-400">
              {orders.filter((o) => o.status === 'Preparing').length}
            </p>
            <p className="text-xs text-muted-foreground">Preparing</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-emerald-400">
              ${orders.filter((o) => o.status === 'Closed').reduce((sum, o) => sum + o.total, 0).toFixed(2)}
            </p>
            <p className="text-xs text-muted-foreground">Revenue (Closed)</p>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default LivePOSGrid;
