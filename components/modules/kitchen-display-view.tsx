'use client';

import { useState, useEffect, useRef } from 'react';
import db from '../../src/db/congoDb';
import { CheckCircle, ChefHat, Clock } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface KDSOrderItem {
  id: number;
  name: string;
  quantity: number;
  price: number;
}

interface KDSOrder {
  id: number;
  orderNum: string;
  type: string;
  tableNumber?: string;
  roomNumber?: string;
  items: KDSOrderItem[];
  status: 'Pending' | 'Cooking' | 'Ready';
  createdAt: Date;
}

function useElapsedSeconds(createdAt: Date) {
  const [elapsed, setElapsed] = useState(
    Math.floor((Date.now() - createdAt.getTime()) / 1000)
  );
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsed(Math.floor((Date.now() - createdAt.getTime()) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [createdAt]);
  return elapsed;
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function timerColor(seconds: number) {
  const minutes = seconds / 60;
  if (minutes < 10) return { badge: 'bg-emerald-500/20 text-emerald-400', dot: '🟢' };
  if (minutes < 20) return { badge: 'bg-amber-500/20 text-amber-400', dot: '🟡' };
  return { badge: 'bg-red-500/20 text-red-400', dot: '🔴' };
}

function OrderTicket({
  order,
  onStatusChange,
}: {
  order: KDSOrder;
  onStatusChange: (id: number, status: 'Cooking' | 'Ready') => void;
}) {
  const elapsed = useElapsedSeconds(order.createdAt);
  const { badge, dot } = timerColor(elapsed);

  const location =
    order.type === 'table'
      ? `Table ${order.tableNumber}`
      : order.type === 'room'
      ? `Room ${order.roomNumber}`
      : 'Takeaway';

  return (
    <Card className="p-4 bg-card border-border flex flex-col gap-3 min-w-[220px]">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-foreground">ORDER #{order.orderNum}</p>
          <p className="text-xs text-muted-foreground">{location}</p>
        </div>
        <span className={`text-xs font-semibold px-2 py-1 rounded ${badge}`}>
          {dot} {formatTime(elapsed)}
        </span>
      </div>

      {/* Items */}
      <div className="flex-1 space-y-1 border-t border-border/30 pt-2">
        {order.items.map((item, idx) => (
          <div key={idx} className="text-xs text-foreground flex justify-between">
            <span>{item.quantity}x {item.name}</span>
          </div>
        ))}
      </div>

      {/* Status badge */}
      <div>
        <span
          className={`text-xs px-2 py-1 rounded font-semibold ${
            order.status === 'Cooking'
              ? 'bg-amber-500/20 text-amber-400'
              : 'bg-gray-500/20 text-gray-400'
          }`}
        >
          {order.status}
        </span>
        {elapsed / 60 >= 20 && (
          <span className="ml-2 text-xs text-red-400 font-semibold">⚠ OVERDUE</span>
        )}
      </div>

      {/* Action Button */}
      {order.status === 'Pending' && (
        <Button
          onClick={() => onStatusChange(order.id, 'Cooking')}
          className="w-full bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 text-xs py-2"
        >
          <ChefHat size={14} className="mr-1" />
          Start Cooking
        </Button>
      )}
      {order.status === 'Cooking' && (
        <Button
          onClick={() => onStatusChange(order.id, 'Ready')}
          className="w-full bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 text-xs py-2"
        >
          <CheckCircle size={14} className="mr-1" />
          Order Ready
        </Button>
      )}
    </Card>
  );
}

export function KitchenDisplayView() {
  const [orders, setOrders] = useState<KDSOrder[]>([]);
  const pollRef = useRef<NodeJS.Timeout | null>(null);

  const fetchOrders = async () => {
    try {
      const res = await db.execute(
        `SELECT * FROM local_orders WHERE status = 'Pending' OR status = 'Cooking'`
      ) as any;
      const rows: any[] = res.result || [];
      const mapped: KDSOrder[] = rows.map((o) => ({
        id: o.id,
        orderNum: o.order_num || o.id?.toString(),
        type: o.type || 'table',
        tableNumber: o.table_number || undefined,
        roomNumber: o.room_number || undefined,
        items: o.items
          ? (() => {
              try { return JSON.parse(atob(o.items)); }
              catch { return []; }
            })()
          : [],
        status: o.status as 'Pending' | 'Cooking' | 'Ready',
        createdAt: new Date(o.created_at || Date.now()),
      }));
      setOrders(mapped);
    } catch (e) {
      console.error('[KDS] Failed to fetch orders:', e);
    }
  };

  const handleStatusChange = async (orderId: number, newStatus: 'Cooking' | 'Ready') => {
    try {
      await db.execute(
        `UPDATE local_orders SET status = '${newStatus}' WHERE id = ${orderId}`
      );
      // Immediately update UI
      setOrders((prev) =>
        prev
          .map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
          .filter((o) => o.status !== 'Ready')
      );
    } catch (e) {
      console.error('[KDS] Failed to update order status:', e);
    }
  };

  useEffect(() => {
    fetchOrders();
    // Poll every 5 seconds for new orders
    pollRef.current = setInterval(fetchOrders, 5000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  const pendingOrders = orders.filter((o) => o.status === 'Pending');
  const cookingOrders = orders.filter((o) => o.status === 'Cooking');

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <ChefHat size={28} className="text-primary" />
            Kitchen Display
          </h2>
          <p className="text-muted-foreground">Live order queue — auto-refreshes every 5 seconds</p>
        </div>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">🟢 &lt; 10 min</span>
          <span className="flex items-center gap-1">🟡 10–20 min</span>
          <span className="flex items-center gap-1">🔴 &gt; 20 min</span>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <Card className="p-4 bg-card border-border">
          <p className="text-sm text-muted-foreground mb-1">Pending</p>
          <p className="text-2xl font-bold text-gray-400">{pendingOrders.length}</p>
        </Card>
        <Card className="p-4 bg-card border-border">
          <p className="text-sm text-muted-foreground mb-1">Cooking</p>
          <p className="text-2xl font-bold text-amber-400">{cookingOrders.length}</p>
        </Card>
      </div>

      {/* Order Grid */}
      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
          <Clock size={48} className="mb-4 opacity-30" />
          <p className="text-lg font-medium">No active orders</p>
          <p className="text-sm">Orders placed from the POS will appear here automatically</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {orders.map((order) => (
            <OrderTicket
              key={order.id}
              order={order}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      )}
    </div>
  );
}
