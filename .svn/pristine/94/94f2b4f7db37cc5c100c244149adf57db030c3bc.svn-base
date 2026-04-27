'use client';

import { useState, useEffect, useRef } from 'react';
import apiClient from '../../src/api/apiClient';
import { Plus, Clock, CheckCircle, ShoppingCart, X, ArrowRight, CreditCard, Search } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';

interface OrderItem {
  id: number;
  name: string;
  quantity: number;
  price: number;
  addedAt: Date;
}

interface Order {
  id: string;
  orderNum: string;
  type: 'table' | 'takeaway' | 'room';
  tableNumber?: string;
  roomNumber?: string;
  items: OrderItem[];
  status: 'Pending' | 'Cooking' | 'Ready' | 'Served' | 'Paid';
  createdAt: Date;
  total: number;
}

export function RestaurantView() {
  const [orderType, setOrderType] = useState<'table' | 'takeaway' | 'room'>('table');
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedTable, setSelectedTable] = useState<number | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<string>('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [menuSearch, setMenuSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [discountValue, setDiscountValue] = useState(0);
  const [discountReason, setDiscountReason] = useState('');
  const [membershipId, setMembershipId] = useState('');
  const [employeeName, setEmployeeName] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [employeePhone, setEmployeePhone] = useState('');
  const [giftCardNumber, setGiftCardNumber] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');
  const [isDiscountEnabled, setIsDiscountEnabled] = useState(false);
  // const [orders, setOrders] = useState<Order[]>([
  //   {
  //     id: '1',
  //     orderNum: '5001',
  //     type: 'table',
  //     tableNumber: '1',
  //     items: [
  //       { id: 1, name: 'Grilled Salmon', quantity: 1, price: 24.99, addedAt: new Date() },
  //       { id: 3, name: 'Caesar Salad', quantity: 2, price: 12.99, addedAt: new Date() },
  //     ],
  //     status: 'Cooking',
  //     createdAt: new Date(Date.now() - 15 * 60000),
  //     total: 50.97,
  //   },
  // ]);


  const [orders, setOrders] = useState<Order[]>([]);

  const pollRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const result = await apiClient.get('/restaurant/orders', {
          strategy: 'cache-first',
          checkLocal: async (db: any) => {
            const res = await db.execute("SELECT * FROM local_orders");
            return res.result || [];
          },
          onServerData: async () => { },
        });
        if (result.data && result.data.length > 0) {
          setOrders(result.data.map((o: any) => ({
            id: o.id?.toString() || Date.now().toString(),
            orderNum: o.order_num || '',
            type: o.type || 'table',
            tableNumber: o.table_number || undefined,
            roomNumber: o.room_number || undefined,
            items: o.items ? JSON.parse(atob(o.items)) : [],
            status: o.status || 'Pending',
            createdAt: new Date(o.created_at || Date.now()),
            total: Number(o.total) || 0,
          })));
        }
      } catch (e) {
        console.log('[SipNDine] No restaurant orders');
      }
    };
    fetchOrders();
    // Poll every 5 seconds so KDS status changes (Cooking / Ready) are reflected here
    pollRef.current = setInterval(fetchOrders, 5000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);


  const menuItems = [
    { id: 1, name: 'Grilled Salmon', category: 'Main', price: 24.99 },
    { id: 2, name: 'Burger Combo', category: 'Main', price: 16.99 },
    { id: 3, name: 'Caesar Salad', category: 'Appetizer', price: 12.99 },
    { id: 4, name: 'Pasta Carbonara', category: 'Main', price: 18.99 },
    { id: 5, name: 'French Fries', category: 'Side', price: 8.99 },
    { id: 6, name: 'Wine Selection', category: 'Beverage', price: 14.99 },
  ];

  const tables = [
    { id: 1, number: '1', seats: 2, status: 'Occupied', guests: 2 },
    { id: 2, number: '2', seats: 4, status: 'Occupied', guests: 4 },
    { id: 3, number: '3', seats: 2, status: 'Available', guests: 0 },
    { id: 4, number: '4', seats: 6, status: 'Occupied', guests: 5 },
    { id: 5, number: '5', seats: 4, status: 'Cleaning', guests: 0 },
    { id: 6, number: '6', seats: 2, status: 'Available', guests: 0 },
  ];

  const rooms = ['101', '102', '103', '104', '105', '201', '202', '203'];

  const [cartItems, setCartItems] = useState<number>(0);
  const pendingOrders = orders.filter(order => order.status === 'Pending');

  const categories = ['All', ...Array.from(new Set(menuItems.map((item) => item.category)))];

  const filteredMenuItems = menuItems.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(menuSearch.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const calculateDiscount = (baseAmount: number) => {
    if (discountValue <= 0) return 0;
    if (discountType === 'percentage') {
      return (baseAmount * discountValue) / 100;
    } else {
      return Math.min(discountValue, baseAmount);
    }
  };

  const handleProcessPayment = () => {
    if (selectedOrder && selectedPaymentMethod) {
      const discount = calculateDiscount(selectedOrder.total);
      const finalAmount = selectedOrder.total - discount;

      const paymentLog = {
        orderNum: selectedOrder.orderNum,
        amount: selectedOrder.total,
        discount: discount,
        discountType: discountValue > 0 ? discountType : 'none',
        discountReason: discountReason,
        membershipId: membershipId || null,
        employeeInfo: employeeName ? { name: employeeName, id: employeeId, phone: employeePhone } : null,
        paymentMethod: selectedPaymentMethod,
        giftCardNumber: selectedPaymentMethod === 'giftcard' ? giftCardNumber : null,
        finalAmount: finalAmount,
        processedAt: new Date().toISOString(),
      };

      console.log('[v0] Payment processed:', paymentLog);

      setOrders(orders.map((o) => (o.id === selectedOrder.id ? { ...o, status: 'Paid' } : o)));
      setIsPaymentModalOpen(false);
      setSelectedOrder(null);
      resetPaymentState();
    }
  };

  const resetPaymentState = () => {
    setDiscountType('percentage');
    setDiscountValue(0);
    setDiscountReason('');
    setMembershipId('');
    setEmployeeName('');
    setEmployeeId('');
    setEmployeePhone('');
    setGiftCardNumber('');
    setSelectedPaymentMethod('');
    setIsDiscountEnabled(false);
  };

  const addToCart = (item: typeof menuItems[0]) => {
    const existingItem = cart.find((i) => i.id === item.id);
    if (existingItem) {
      setCart(cart.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i)));
    } else {
      setCart([...cart, { id: item.id, name: item.name, quantity: 1, price: item.price, addedAt: new Date() }]);
    }
  };

  const removeFromCart = (itemId: number) => {
    setCart(cart.filter((i) => i.id !== itemId));
  };

  const updateQuantity = (itemId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
    } else {
      setCart(cart.map((i) => (i.id === itemId ? { ...i, quantity } : i)));
    }
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const openNewOrder = (type: 'table' | 'takeaway' | 'room') => {
    setOrderType(type);
    setCart([]);
    setSelectedTable(null);
    setSelectedRoom('');
    setMenuSearch('');
    setSelectedCategory('All');
    if (type === 'table') {
      setSelectedTable(3); // Default to first available table
    }
    setIsOrderModalOpen(true);
  };

  // const placeOrder = () => {
  //   if (cart.length === 0) return;

  //   const newOrder: Order = {
  //     id: Date.now().toString(),
  //     orderNum: `500${orders.length + 1}`,
  //     type: orderType,
  //     tableNumber: orderType === 'table' ? selectedTable?.toString() : undefined,
  //     roomNumber: orderType === 'room' ? selectedRoom : undefined,
  //     items: cart,
  //     status: 'Pending',
  //     createdAt: new Date(),
  //     total: cartTotal,
  //   };

  //   setOrders([...orders, newOrder]);
  //   setCart([]);
  //   setIsOrderModalOpen(false);
  //   console.log('[v0] Order placed:', newOrder);
  // };


  const placeOrder = async () => {
    if (cart.length === 0) return;
    const newOrder: Order = {
      id: Date.now().toString(),
      orderNum: `500${orders.length + 1}`,
      type: orderType,
      tableNumber: orderType === 'table' ? selectedTable?.toString() : undefined,
      roomNumber: orderType === 'room' ? selectedRoom : undefined,
      items: cart,
      status: 'Pending',
      createdAt: new Date(),
      total: cartTotal,
    };
    try {
      await apiClient.request({
        method: 'POST',
        url: '/restaurant/orders',
        data: {
          order_num: newOrder.orderNum,
          type: newOrder.type,
          table_number: newOrder.tableNumber || '',
          room_number: newOrder.roomNumber || '',
          items: btoa(JSON.stringify(newOrder.items)),
          status: 'Pending',
          total: newOrder.total,
          created_at: newOrder.createdAt.toISOString(),
        },
        handlers: {
          optimistic: async (ctx: any) => {
            const o = ctx.request.data;
            await ctx.db.execute(
              `INSERT INTO local_orders (order_num, type, table_number, room_number, items, status, total, created_at, _clientMutationId)
             VALUES ('${o.order_num}','${o.type}','${o.table_number}','${o.room_number}','${o.items}','${o.status}',${o.total},'${o.created_at}','${ctx.mutationId}')`
            );
          },
          onSuccess: async () => { },
          onFailure: async (ctx: any) => {
            const status = ctx.error?.response?.status ?? 0;
            if (status >= 400 && status < 500) {
              await ctx.db.execute(
                `DELETE FROM local_orders WHERE _clientMutationId='${ctx.mutationId}'`
              );
            }
          },
        },
      });
    } catch (e) {
      console.log('[SipNDine] Order saved locally');
    }
    setOrders([...orders, newOrder]);
    setCart([]);
    setIsOrderModalOpen(false);
    console.log('[v0] Order placed:', newOrder);
  };

  const transferToRoom = (order: Order, roomNum: string) => {
    setOrders(orders.map((o) =>
      o.id === order.id ? { ...o, type: 'room', roomNumber: roomNum } : o
    ));
    console.log('[v0] Order transferred to room:', roomNum);
  };

  const addItemsToOrder = (order: Order) => {
    setSelectedOrder(order);
    setCart(order.items);
    setIsOrderModalOpen(true);
  };

  const finalizeOrderAdditions = (order: Order) => {
    const newItems = cart.filter(item => !order.items.some(oi => oi.id === item.id && oi.addedAt === item.addedAt));
    const updatedOrder = {
      ...order,
      items: cart,
      total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    };
    setOrders(orders.map((o) => (o.id === order.id ? updatedOrder : o)));
    setCart([]);
    setSelectedOrder(null);
    setIsOrderModalOpen(false);
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Restaurant & POS</h2>
          <p className="text-muted-foreground">Manage orders and table service</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => openNewOrder('table')}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            <Plus className="w-4 h-4 mr-2" />
            Table Order
          </Button>
          <Button
            onClick={() => openNewOrder('takeaway')}
            className="bg-accent hover:bg-accent/90 text-accent-foreground"
          >
            <Plus className="w-4 h-4 mr-2" />
            Takeaway
          </Button>
          <Button
            onClick={() => openNewOrder('room')}
            className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-400"
          >
            <Plus className="w-4 h-4 mr-2" />
            Room Service
          </Button>
        </div>
      </div>

      {/* Order Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card className="p-4 bg-card border-border">
          <p className="text-sm text-muted-foreground mb-1">Total Orders</p>
          <p className="text-2xl font-bold text-foreground">{orders.length}</p>
          <p className="text-xs text-primary mt-1">{orders.filter((o) => o.status === 'Cooking').length} cooking</p>
        </Card>
        <Card className="p-4 bg-card border-border">
          <p className="text-sm text-muted-foreground mb-1">Table Orders</p>
          <p className="text-2xl font-bold text-foreground">{orders.filter((o) => o.type === 'table').length}</p>
          <p className="text-xs text-blue-400 mt-1">Active tables</p>
        </Card>
        <Card className="p-4 bg-card border-border">
          <p className="text-sm text-muted-foreground mb-1">Takeaway Orders</p>
          <p className="text-2xl font-bold text-foreground">{orders.filter((o) => o.type === 'takeaway').length}</p>
          <p className="text-xs text-accent mt-1">Pending pickup</p>
        </Card>
        <Card className="p-4 bg-card border-border">
          <p className="text-sm text-muted-foreground mb-1">Daily Revenue</p>
          <p className="text-2xl font-bold text-foreground">${orders.reduce((sum, o) => sum + o.total, 0).toFixed(2)}</p>
          <p className="text-xs text-emerald-400 mt-1">All orders</p>
        </Card>
      </div>

      {/* Active Orders */}
      <Card className="p-6 bg-card border-border mb-8">
        <h3 className="text-lg font-semibold text-foreground mb-4">Active Orders</h3>
        {orders.length === 0 ? (
          <p className="text-muted-foreground text-sm">No active orders</p>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <div key={order.id} className="p-4 bg-border rounded-lg">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-foreground">Order #{order.orderNum}</p>
                    <p className="text-xs text-muted-foreground">
                      {order.type === 'table'
                        ? `Table ${order.tableNumber}`
                        : order.type === 'room'
                          ? `Room ${order.roomNumber}`
                          : 'Takeaway'}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-semibold px-2 py-1 rounded ${order.status === 'Cooking'
                      ? 'bg-amber-500/20 text-amber-400'
                      : order.status === 'Ready'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : order.status === 'Paid'
                          ? 'bg-blue-500/20 text-blue-400'
                          : 'bg-gray-500/20 text-gray-400'
                      }`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="mb-3 pb-3 border-b border-border/30">
                  <div className="text-xs space-y-1">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-muted-foreground">
                        <span>
                          {item.name} x{item.quantity}
                        </span>
                        <span>${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between mt-2 pt-2 border-t border-border/30 text-sm font-semibold">
                    <span>Total:</span>
                    <span className="text-primary">${order.total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {order.status !== 'Paid' && (
                    <>
                      <button
                        onClick={() => {
                          addItemsToOrder(order);
                        }}
                        className="flex-1 py-2 px-3 bg-primary/20 text-primary rounded text-sm font-medium hover:bg-primary/30 flex items-center justify-center gap-1"
                      >
                        <Plus size={14} />
                        Add Items
                      </button>
                      {order.type === 'table' && (
                        <button
                          onClick={() => {
                            const roomNum = prompt('Enter room number:');
                            if (roomNum) transferToRoom(order, roomNum);
                          }}
                          className="flex-1 py-2 px-3 bg-blue-500/20 text-blue-400 rounded text-sm font-medium hover:bg-blue-500/30 flex items-center justify-center gap-1"
                        >
                          <ArrowRight size={14} />
                          Move to Room
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          setIsPaymentModalOpen(true);
                        }}
                        className="flex-1 py-2 px-3 bg-emerald-500/20 text-emerald-400 rounded text-sm font-medium hover:bg-emerald-500/30 flex items-center justify-center gap-1"
                      >
                        <CreditCard size={14} />
                        Payment
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Order Modal */}
      {isOrderModalOpen && (
        <Modal
          isOpen={isOrderModalOpen}
          onClose={() => {
            setIsOrderModalOpen(false);
            setSelectedOrder(null);
            setCart([]);
          }}
          title={
            selectedOrder
              ? `Add Items - Order #${selectedOrder.orderNum}`
              : `New ${orderType === 'table' ? 'Table' : orderType === 'room' ? 'Room Service' : 'Takeaway'} Order`
          }
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setIsOrderModalOpen(false);
                  setSelectedOrder(null);
                  setCart([]);
                }}
              >
                Cancel
              </Button>
              {!selectedOrder && orderType === 'table' && !selectedTable && (
                <div className="flex-1">
                  <p className="text-xs text-amber-400 mb-2">Select a table first</p>
                </div>
              )}
              {!selectedOrder && orderType === 'room' && !selectedRoom && (
                <div className="flex-1">
                  <p className="text-xs text-amber-400 mb-2">Select a room first</p>
                </div>
              )}
              <Button
                disabled={cart.length === 0 || (!selectedOrder && orderType === 'table' && !selectedTable) || (!selectedOrder && orderType === 'room' && !selectedRoom)}
                onClick={() => {
                  if (selectedOrder) {
                    finalizeOrderAdditions(selectedOrder);
                  } else {
                    placeOrder();
                  }
                }}
                className="bg-primary hover:bg-primary/90 text-primary-foreground flex items-center gap-2"
              >
                <ShoppingCart size={16} />
                {selectedOrder ? `Update Order (${cart.length} items)` : `Place Order (${cart.length} items)`}
              </Button>
            </div>
          }
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Menu Section */}
            <div className="lg:col-span-2">
              {!selectedOrder && (
                <div className="mb-4">
                  {orderType === 'table' && (
                    <div>
                      <label className="text-sm font-medium text-foreground mb-2 block">Select Table</label>
                      <div className="grid grid-cols-3 gap-2">
                        {tables.map((table) => (
                          <button
                            key={table.id}
                            onClick={() => setSelectedTable(table.id)}
                            disabled={table.status === 'Cleaning'}
                            className={`py-2 px-3 rounded text-sm font-medium transition-colors ${selectedTable === table.id
                              ? 'bg-primary text-primary-foreground'
                              : table.status === 'Cleaning'
                                ? 'bg-border text-muted-foreground cursor-not-allowed'
                                : 'bg-border hover:bg-border/80 text-foreground'
                              }`}
                          >
                            T{table.number}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {orderType === 'room' && (
                    <div>
                      <label className="text-sm font-medium text-foreground mb-2 block">Select Room</label>
                      <div className="grid grid-cols-4 gap-2">
                        {rooms.map((room) => (
                          <button
                            key={room}
                            onClick={() => setSelectedRoom(room)}
                            className={`py-2 px-3 rounded text-sm font-medium transition-colors ${selectedRoom === room
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-border hover:bg-border/80 text-foreground'
                              }`}
                          >
                            {room}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="mb-4 space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search menu items..."
                    value={menuSearch}
                    onChange={(e) => setMenuSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${selectedCategory === category
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-border hover:bg-border/80 text-foreground'
                        }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              <h3 className="font-semibold text-foreground mb-3">
                Menu Items {filteredMenuItems.length !== menuItems.length && `(${filteredMenuItems.length})`}
              </h3>
              <div className="grid grid-cols-1 gap-2 max-h-96 overflow-y-auto">
                {filteredMenuItems.length === 0 ? (
                  <div className="p-4 text-center text-muted-foreground text-sm">
                    No items found matching your filters
                  </div>
                ) : (
                  filteredMenuItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 bg-background border border-border rounded-lg flex items-center justify-between hover:border-primary/50 transition-colors"
                    >
                      <div className="flex-1">
                        <p className="text-sm font-medium text-foreground">{item.name}</p>
                        <p className="text-xs text-muted-foreground">{item.category}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-primary">${item.price.toFixed(2)}</span>
                        <button
                          onClick={() => addToCart(item)}
                          className="bg-primary/20 text-primary rounded px-2 py-1 text-xs font-medium hover:bg-primary/30"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Cart Section */}
            <div className="lg:col-span-1">
              <div className="sticky top-0 bg-background border border-border rounded-lg p-4">
                <h3 className="font-semibold text-foreground mb-3">Order Summary</h3>
                {cart.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No items added</p>
                ) : (
                  <>
                    <div className="space-y-2 mb-4 max-h-64 overflow-y-auto">
                      {cart.map((item) => (
                        <div key={item.id} className="text-xs">
                          <div className="flex justify-between items-center">
                            <span className="text-foreground">{item.name}</span>
                            <button
                              onClick={() => removeFromCart(item.id)}
                              className="text-red-400 hover:text-red-300"
                            >
                              <X size={14} />
                            </button>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="px-2 py-1 bg-border hover:bg-border/80 rounded text-xs text-foreground"
                            >
                              -
                            </button>
                            <span className="text-foreground w-6 text-center">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="px-2 py-1 bg-border hover:bg-border/80 rounded text-xs text-foreground"
                            >
                              +
                            </button>
                            <span className="ml-auto text-primary font-semibold">
                              ${(item.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-border/30 pt-3">
                      <div className="flex justify-between text-sm font-bold text-foreground">
                        <span>Total:</span>
                        <span className="text-primary">${cartTotal.toFixed(2)}</span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Discount Section - Collapsible */}
            {isDiscountEnabled && (
              <div className="p-4 bg-background border border-border rounded-lg">
                <h4 className="text-sm font-semibold text-foreground mb-3">Discount Details</h4>
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setDiscountType('percentage')}
                      className={`flex-1 py-2 px-3 rounded text-sm font-medium transition-colors ${discountType === 'percentage'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-border hover:bg-border/80 text-foreground'
                        }`}
                    >
                      % Percentage
                    </button>
                    <button
                      onClick={() => setDiscountType('fixed')}
                      className={`flex-1 py-2 px-3 rounded text-sm font-medium transition-colors ${discountType === 'fixed'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-border hover:bg-border/80 text-foreground'
                        }`}
                    >
                      $ Fixed Amount
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <div className="flex-1">
                      <label className="text-xs text-muted-foreground mb-1 block">Discount Value</label>
                      <div className="flex items-center">
                        <input
                          type="number"
                          min="0"
                          value={discountValue}
                          onChange={(e) => setDiscountValue(parseFloat(e.target.value) || 0)}
                          className="flex-1 px-3 py-2 bg-border border border-border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                          placeholder={discountType === 'percentage' ? '0-100' : '0.00'}
                        />
                        <span className="ml-2 text-sm font-semibold text-foreground">
                          {discountType === 'percentage' ? '%' : '$'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Discount Reason</label>
                    <input
                      type="text"
                      value={discountReason}
                      onChange={(e) => setDiscountReason(e.target.value)}
                      placeholder="e.g., Member discount, Promotion"
                      className="w-full px-3 py-2 bg-border border border-border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  {/* Discount Logging Section */}
                  <div className="p-3 bg-border/30 rounded-lg space-y-2">
                    <p className="text-xs font-medium text-foreground">Discount Authorization</p>
                    <div className="space-y-2">
                      <div>
                        <label className="text-xs text-muted-foreground mb-1 block">Membership ID (if applicable)</label>
                        <input
                          type="text"
                          value={membershipId}
                          onChange={(e) => setMembershipId(e.target.value)}
                          placeholder="Enter membership ID"
                          className="w-full px-2 py-1 bg-background border border-border rounded text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-xs text-muted-foreground mb-1 block">Employee Name</label>
                          <input
                            type="text"
                            value={employeeName}
                            onChange={(e) => setEmployeeName(e.target.value)}
                            placeholder="Name"
                            className="w-full px-2 py-1 bg-background border border-border rounded text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground mb-1 block">Employee ID</label>
                          <input
                            type="text"
                            value={employeeId}
                            onChange={(e) => setEmployeeId(e.target.value)}
                            placeholder="ID"
                            className="w-full px-2 py-1 bg-background border border-border rounded text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground mb-1 block">Phone Number</label>
                        <input
                          type="tel"
                          value={employeePhone}
                          onChange={(e) => setEmployeePhone(e.target.value)}
                          placeholder="Phone"
                          className="w-full px-2 py-1 bg-background border border-border rounded text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Final Amount Summary */}
            {isDiscountEnabled && discountValue > 0 && selectedOrder && (
              <div className="p-4 bg-background border border-border rounded-lg">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal:</span>
                    <span>${selectedOrder.total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-red-400">
                    <span>
                      Discount ({discountType === 'percentage' ? `${discountValue}%` : `$${discountValue.toFixed(2)}`}):
                    </span>
                    <span>-${calculateDiscount(selectedOrder.total).toFixed(2)}</span>
                  </div>
                  <div className="border-t border-border/30 pt-2 flex justify-between font-bold text-foreground">
                    <span>Final Amount:</span>
                    <span className="text-primary">${(selectedOrder.total - calculateDiscount(selectedOrder.total)).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Payment Methods */}
            <div>
              <p className="text-sm font-semibold text-foreground mb-3">Select Payment Method</p>
              <div className="space-y-2">
                <button
                  onClick={() => setSelectedPaymentMethod('cash')}
                  className={`w-full p-3 rounded-lg text-left transition-colors ${selectedPaymentMethod === 'cash'
                    ? 'bg-primary/20 border border-primary text-foreground'
                    : 'bg-border hover:bg-border/80 text-foreground'
                    }`}
                >
                  <p className="text-sm font-medium">Cash Payment</p>
                  <p className="text-xs text-muted-foreground">Pay with cash</p>
                </button>
                <button
                  onClick={() => setSelectedPaymentMethod('card')}
                  className={`w-full p-3 rounded-lg text-left transition-colors ${selectedPaymentMethod === 'card'
                    ? 'bg-primary/20 border border-primary text-foreground'
                    : 'bg-border hover:bg-border/80 text-foreground'
                    }`}
                >
                  <p className="text-sm font-medium">Card Payment</p>
                  <p className="text-xs text-muted-foreground">Debit or Credit Card</p>
                </button>
                <button
                  onClick={() => setSelectedPaymentMethod('digital')}
                  className={`w-full p-3 rounded-lg text-left transition-colors ${selectedPaymentMethod === 'digital'
                    ? 'bg-primary/20 border border-primary text-foreground'
                    : 'bg-border hover:bg-border/80 text-foreground'
                    }`}
                >
                  <p className="text-sm font-medium">Digital Payment</p>
                  <p className="text-xs text-muted-foreground">Mobile Wallet / QR Code</p>
                </button>
                <button
                  onClick={() => setSelectedPaymentMethod('giftcard')}
                  className={`w-full p-3 rounded-lg text-left transition-colors ${selectedPaymentMethod === 'giftcard'
                    ? 'bg-amber-500/10 border border-amber-500 text-amber-400'
                    : 'bg-border hover:bg-border/80 text-foreground'
                    }`}
                >
                  <p className="text-sm font-medium">Gift Card</p>
                  <p className="text-xs text-muted-foreground">Pay using gift card</p>
                </button>
                {selectedOrder && selectedOrder.type === 'room' && (
                  <button
                    onClick={() => setSelectedPaymentMethod('roomcredit')}
                    className={`w-full p-3 rounded-lg text-left transition-colors ${selectedPaymentMethod === 'roomcredit'
                      ? 'bg-blue-500/10 border border-blue-500 text-blue-400'
                      : 'bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-400'
                      }`}
                  >
                    <p className="text-sm font-medium">Bill to Room Credit</p>
                    <p className="text-xs text-muted-foreground">Add to room bill</p>
                  </button>
                )}
                <button
                  onClick={() => setSelectedPaymentMethod('partycredit')}
                  className={`w-full p-3 rounded-lg text-left transition-colors ${selectedPaymentMethod === 'partycredit'
                    ? 'bg-purple-500/10 border border-purple-500 text-purple-400'
                    : 'bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-400'
                    }`}
                >
                  <p className="text-sm font-medium">Bill to Party Credit</p>
                  <p className="text-xs text-muted-foreground">Add to party account</p>
                </button>
                <button
                  onClick={() => setSelectedPaymentMethod('other')}
                  className={`w-full p-3 rounded-lg text-left transition-colors ${selectedPaymentMethod === 'other'
                    ? 'bg-primary/20 border border-primary text-foreground'
                    : 'bg-border hover:bg-border/80 text-foreground'
                    }`}
                >
                  <p className="text-sm font-medium">Other Method</p>
                  <p className="text-xs text-muted-foreground">Check / Bank Transfer</p>
                </button>
              </div>
            </div>

            {/* Gift Card Details */}
            {selectedPaymentMethod === 'giftcard' && (
              <div className="p-4 bg-background border border-border rounded-lg">
                <label className="text-sm font-medium text-foreground mb-2 block">Gift Card Number</label>
                <input
                  type="text"
                  value={giftCardNumber}
                  onChange={(e) => setGiftCardNumber(e.target.value)}
                  placeholder="Enter 16-digit gift card number"
                  className="w-full px-3 py-2 bg-border border border-border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Payment Modal */}
      {isPaymentModalOpen && selectedOrder && (
        <Modal
          isOpen={isPaymentModalOpen}
          onClose={() => {
            setIsPaymentModalOpen(false);
            setSelectedOrder(null);
            resetPaymentState();
          }}
          title={`Payment - Order #${selectedOrder.orderNum}`}
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setIsPaymentModalOpen(false);
                  setSelectedOrder(null);
                  resetPaymentState();
                }}
              >
                Cancel
              </Button>
              <Button
                disabled={!selectedPaymentMethod}
                onClick={handleProcessPayment}
                className="bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 disabled:opacity-50"
              >
                Confirm Payment
              </Button>
            </div>
          }
        >
          <div className="space-y-6 max-h-[70vh] overflow-y-auto">
            {/* Order Summary */}
            <div className="p-4 bg-background border border-border rounded-lg">
              <p className="text-xs text-muted-foreground mb-1">Subtotal</p>
              <p className="text-2xl font-bold text-foreground mb-3">${selectedOrder.total.toFixed(2)}</p>
              <div className="space-y-1 text-xs text-muted-foreground">
                <p>Items: {selectedOrder.items.length}</p>
                <p>Type: {selectedOrder.type === 'table' ? `Table ${selectedOrder.tableNumber}` : selectedOrder.type === 'room' ? `Room ${selectedOrder.roomNumber}` : 'Takeaway'}</p>
              </div>
            </div>

            {/* Discount Toggle */}
            <div className="p-4 bg-background border border-border rounded-lg">
              <button
                onClick={() => setIsDiscountEnabled(!isDiscountEnabled)}
                className="w-full flex items-center justify-between hover:opacity-80 transition-opacity"
              >
                <span className="text-sm font-semibold text-foreground">Apply Discount</span>
                <div
                  className={`w-10 h-6 rounded-full transition-colors ${isDiscountEnabled ? 'bg-primary' : 'bg-border'
                    }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-foreground transition-transform ${isDiscountEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                  />
                </div>
              </button>
            </div>

            {/* Discount Section - Collapsible */}
            {isDiscountEnabled && (
              <div className="p-4 bg-background border border-border rounded-lg">
                <h4 className="text-sm font-semibold text-foreground mb-3">Discount Details</h4>
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setDiscountType('percentage')}
                      className={`flex-1 py-2 px-3 rounded text-sm font-medium transition-colors ${discountType === 'percentage'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-border hover:bg-border/80 text-foreground'
                        }`}
                    >
                      % Percentage
                    </button>
                    <button
                      onClick={() => setDiscountType('fixed')}
                      className={`flex-1 py-2 px-3 rounded text-sm font-medium transition-colors ${discountType === 'fixed'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-border hover:bg-border/80 text-foreground'
                        }`}
                    >
                      $ Fixed Amount
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <div className="flex-1">
                      <label className="text-xs text-muted-foreground mb-1 block">Discount Value</label>
                      <div className="flex items-center">
                        <input
                          type="number"
                          min="0"
                          value={discountValue}
                          onChange={(e) => setDiscountValue(parseFloat(e.target.value) || 0)}
                          className="flex-1 px-3 py-2 bg-border border border-border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                          placeholder={discountType === 'percentage' ? '0-100' : '0.00'}
                        />
                        <span className="ml-2 text-sm font-semibold text-foreground">
                          {discountType === 'percentage' ? '%' : '$'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Discount Reason</label>
                    <input
                      type="text"
                      value={discountReason}
                      onChange={(e) => setDiscountReason(e.target.value)}
                      placeholder="e.g., Member discount, Promotion"
                      className="w-full px-3 py-2 bg-border border border-border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  {/* Discount Logging Section */}
                  <div className="p-3 bg-border/30 rounded-lg space-y-2">
                    <p className="text-xs font-medium text-foreground">Discount Authorization</p>
                    <div className="space-y-2">
                      <div>
                        <label className="text-xs text-muted-foreground mb-1 block">Membership ID (if applicable)</label>
                        <input
                          type="text"
                          value={membershipId}
                          onChange={(e) => setMembershipId(e.target.value)}
                          placeholder="Enter membership ID"
                          className="w-full px-2 py-1 bg-background border border-border rounded text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-xs text-muted-foreground mb-1 block">Employee Name</label>
                          <input
                            type="text"
                            value={employeeName}
                            onChange={(e) => setEmployeeName(e.target.value)}
                            placeholder="Name"
                            className="w-full px-2 py-1 bg-background border border-border rounded text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground mb-1 block">Employee ID</label>
                          <input
                            type="text"
                            value={employeeId}
                            onChange={(e) => setEmployeeId(e.target.value)}
                            placeholder="ID"
                            className="w-full px-2 py-1 bg-background border border-border rounded text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground mb-1 block">Phone Number</label>
                        <input
                          type="tel"
                          value={employeePhone}
                          onChange={(e) => setEmployeePhone(e.target.value)}
                          placeholder="Phone"
                          className="w-full px-2 py-1 bg-background border border-border rounded text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Final Amount Summary */}
            {isDiscountEnabled && discountValue > 0 && (
              <div className="p-4 bg-background border border-border rounded-lg">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal:</span>
                    <span>${selectedOrder.total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-red-400">
                    <span>
                      Discount ({discountType === 'percentage' ? `${discountValue}%` : `$${discountValue.toFixed(2)}`}):
                    </span>
                    <span>-${calculateDiscount(selectedOrder.total).toFixed(2)}</span>
                  </div>
                  <div className="border-t border-border/30 pt-2 flex justify-between font-bold text-foreground">
                    <span>Final Amount:</span>
                    <span className="text-primary">${(selectedOrder.total - calculateDiscount(selectedOrder.total)).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Payment Methods */}
            <div>
              <p className="text-sm font-semibold text-foreground mb-3">Select Payment Method</p>
              <div className="space-y-2">
                <button
                  onClick={() => setSelectedPaymentMethod('cash')}
                  className={`w-full p-3 rounded-lg text-left transition-colors ${selectedPaymentMethod === 'cash'
                    ? 'bg-primary/20 border border-primary text-foreground'
                    : 'bg-border hover:bg-border/80 text-foreground'
                    }`}
                >
                  <p className="text-sm font-medium">Cash Payment</p>
                  <p className="text-xs text-muted-foreground">Pay with cash</p>
                </button>
                <button
                  onClick={() => setSelectedPaymentMethod('card')}
                  className={`w-full p-3 rounded-lg text-left transition-colors ${selectedPaymentMethod === 'card'
                    ? 'bg-primary/20 border border-primary text-foreground'
                    : 'bg-border hover:bg-border/80 text-foreground'
                    }`}
                >
                  <p className="text-sm font-medium">Card Payment</p>
                  <p className="text-xs text-muted-foreground">Debit or Credit Card</p>
                </button>
                <button
                  onClick={() => setSelectedPaymentMethod('digital')}
                  className={`w-full p-3 rounded-lg text-left transition-colors ${selectedPaymentMethod === 'digital'
                    ? 'bg-primary/20 border border-primary text-foreground'
                    : 'bg-border hover:bg-border/80 text-foreground'
                    }`}
                >
                  <p className="text-sm font-medium">Digital Payment</p>
                  <p className="text-xs text-muted-foreground">Mobile Wallet / QR Code</p>
                </button>
                <button
                  onClick={() => setSelectedPaymentMethod('giftcard')}
                  className={`w-full p-3 rounded-lg text-left transition-colors ${selectedPaymentMethod === 'giftcard'
                    ? 'bg-amber-500/10 border border-amber-500 text-amber-400'
                    : 'bg-border hover:bg-border/80 text-foreground'
                    }`}
                >
                  <p className="text-sm font-medium">Gift Card</p>
                  <p className="text-xs text-muted-foreground">Pay using gift card</p>
                </button>
                {selectedOrder.type === 'room' && (
                  <button
                    onClick={() => setSelectedPaymentMethod('roomcredit')}
                    className={`w-full p-3 rounded-lg text-left transition-colors ${selectedPaymentMethod === 'roomcredit'
                      ? 'bg-blue-500/10 border border-blue-500 text-blue-400'
                      : 'bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-400'
                      }`}
                  >
                    <p className="text-sm font-medium">Bill to Room Credit</p>
                    <p className="text-xs text-muted-foreground">Add to room bill</p>
                  </button>
                )}
                <button
                  onClick={() => setSelectedPaymentMethod('partycredit')}
                  className={`w-full p-3 rounded-lg text-left transition-colors ${selectedPaymentMethod === 'partycredit'
                    ? 'bg-purple-500/10 border border-purple-500 text-purple-400'
                    : 'bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-400'
                    }`}
                >
                  <p className="text-sm font-medium">Bill to Party Credit</p>
                  <p className="text-xs text-muted-foreground">Add to party account</p>
                </button>
                <button
                  onClick={() => setSelectedPaymentMethod('other')}
                  className={`w-full p-3 rounded-lg text-left transition-colors ${selectedPaymentMethod === 'other'
                    ? 'bg-primary/20 border border-primary text-foreground'
                    : 'bg-border hover:bg-border/80 text-foreground'
                    }`}
                >
                  <p className="text-sm font-medium">Other Method</p>
                  <p className="text-xs text-muted-foreground">Check / Bank Transfer</p>
                </button>
              </div>
            </div>

            {/* Gift Card Details */}
            {selectedPaymentMethod === 'giftcard' && (
              <div className="p-4 bg-background border border-border rounded-lg">
                <label className="text-sm font-medium text-foreground mb-2 block">Gift Card Number</label>
                <input
                  type="text"
                  value={giftCardNumber}
                  onChange={(e) => setGiftCardNumber(e.target.value)}
                  placeholder="Enter 16-digit gift card number"
                  className="w-full px-3 py-2 bg-border border border-border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Kitchen Orders */}
      <Card className="p-6 bg-card border-border">
        <h3 className="text-lg font-semibold text-foreground mb-4">Kitchen Orders</h3>
        <div className="space-y-3">
          {pendingOrders.map((order) => (
            <div key={order.id} className="p-4 bg-border rounded-lg">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-sm font-semibold text-foreground">Order #{order.orderNum}</p>
                  <p className="text-xs text-muted-foreground">Table {order.tableNumber}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-semibold px-2 py-1 rounded ${order.status === 'Ready'
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-amber-500/20 text-amber-400'
                    }`}>
                    {order.status}
                  </span>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock size={12} />
                    {order.createdAt.toLocaleTimeString()}
                  </span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                {order.items.map(item => `${item.name} (${item.quantity})`).join(', ')}
              </p>
              <div className="flex gap-2">
                {order.status === 'Ready' && (
                  <button className="flex-1 py-2 px-3 bg-emerald-500/20 text-emerald-400 rounded text-sm font-medium hover:bg-emerald-500/30 flex items-center justify-center gap-2"
                    onClick={() => {
                      const updatedOrders = orders.map(o => o.id === order.id ? { ...o, status: 'Served' as const } : o);
                      setOrders(updatedOrders);
                    }}
                  >
                    <CheckCircle size={14} />
                    Mark as Served
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
