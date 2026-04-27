'use client';

import { useState, useEffect } from 'react';
import apiClient from '../../src/api/apiClient';
import { Plus, Search, AlertTriangle, ShoppingCart } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';

export function InventoryView() {
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isStockTakeOpen, setIsStockTakeOpen] = useState(false);
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [isEditItemOpen, setIsEditItemOpen] = useState(false);
  // const [selectedItem, setSelectedItem] = useState<(typeof items)[0] | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');

  // const items = [
  //   { id: 1, name: 'Olive Oil', sku: 'OIL-001', quantity: 12, unit: 'liters', minStock: 5, supplier: 'Fresh Supplies Co.', status: 'In Stock' },
  //   { id: 2, name: 'Tomato Sauce', sku: 'SAU-001', quantity: 3, unit: 'cases', minStock: 5, supplier: 'Food Wholesalers', status: 'Low Stock' },
  //   { id: 3, name: 'Pasta', sku: 'PAS-001', quantity: 25, unit: 'kg', minStock: 10, supplier: 'Grain Imports', status: 'In Stock' },
  //   { id: 4, name: 'Chicken Breast', sku: 'MET-001', quantity: 0, unit: 'kg', minStock: 10, supplier: 'Fresh Meats', status: 'Out of Stock' },
  //   { id: 5, name: 'Cheese', sku: 'DAI-001', quantity: 8, unit: 'kg', minStock: 5, supplier: 'Dairy Plus', status: 'In Stock' },
  //   { id: 6, name: 'Vegetables Mix', sku: 'VEG-001', quantity: 4, unit: 'boxes', minStock: 8, supplier: 'Farm Fresh', status: 'Low Stock' },
  // ];



  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const result = await apiClient.get('/inventory', {
          strategy: 'cache-first',
          checkLocal: async (db: any) => {
            const res = await db.execute("SELECT * FROM local_inventory");
            return res.result || [];
          },
          onServerData: async () => { },
        });
        if (result.data && result.data.length > 0) {
          setItems(result.data.map((i: any) => ({
            id: i.id,
            name: i.name || '',
            sku: i.sku || '',
            quantity: Number(i.quantity) || 0,
            unit: i.unit || '',
            minStock: Number(i.min_stock) || 0,
            supplier: i.supplier || '',
            status: i.status || 'In Stock',
          })));
        }
      } catch (e) {
        console.log('[SipNDine] No inventory data');
      }
    };
    fetchItems();
  }, [isAddItemOpen]);

  const [selectedItem, setSelectedItem] = useState<(typeof items)[0] | null>(null);

  const [newItem, setNewItem] = useState({ name: '', sku: '', quantity: 0, unit: 'liters', minStock: 0, supplier: '' });
  const [editItem, setEditItem] = useState({ name: '', sku: '', quantity: 0, unit: '', minStock: 0, supplier: '', status: '' });

  useEffect(() => {
    if (selectedItem && isEditItemOpen) {
      setEditItem({
        name: selectedItem.name,
        sku: selectedItem.sku,
        quantity: selectedItem.quantity,
        unit: selectedItem.unit,
        minStock: selectedItem.minStock,
        supplier: selectedItem.supplier,
        status: selectedItem.status,
      });
    }
  }, [selectedItem, isEditItemOpen]);

  // Derived status based on quantity vs minStock
  const calculateStatus = (qty: number, min: number) => {
    if (qty <= 0) return 'Out of Stock';
    if (qty <= min) return 'Low Stock';
    return 'In Stock';
  };

  const handleAddItem = async () => {
    if (!newItem.name || !newItem.sku) return;

    const status = calculateStatus(newItem.quantity, newItem.minStock);
    const itemData = {
      name: newItem.name,
      sku: newItem.sku,
      quantity: newItem.quantity,
      unit: newItem.unit,
      min_stock: newItem.minStock,
      supplier: newItem.supplier,
      status: status
    };

    const tempId = Date.now();
    const optimisticItem = {
      id: tempId,
      ...itemData,
      minStock: itemData.min_stock
    };

    try {
      await apiClient.request({
        method: 'POST',
        url: '/inventory',
        data: itemData,
        handlers: {
          optimistic: async (ctx: any) => {
            const d = ctx.request.data;
            await ctx.db.execute(
              `INSERT INTO local_inventory (name, sku, quantity, unit, min_stock, supplier, status, _clientMutationId)
               VALUES ('${d.name}', '${d.sku}', ${d.quantity}, '${d.unit}', ${d.min_stock}, '${d.supplier}', '${d.status}', '${ctx.mutationId}')`
            );
          },
          onSuccess: async () => { },
          onFailure: async (ctx: any) => {
            const status = ctx.error?.response?.status ?? 0;
            if (status >= 400 && status < 500) {
              await ctx.db.execute(`DELETE FROM local_inventory WHERE _clientMutationId='${ctx.mutationId}'`);
            }
          }
        }
      });
    } catch (e) {
      console.error('[SipNDine] Error saving inventory item locally');
    }

    setItems([...items, optimisticItem]);
    setIsAddItemOpen(false);
    setNewItem({ name: '', sku: '', quantity: 0, unit: 'liters', minStock: 0, supplier: '' });
  };

  const handleEditItem = async () => {
    if (!selectedItem || !editItem.name || !editItem.sku) return;

    const status = calculateStatus(editItem.quantity, editItem.minStock);
    const updatedData = {
      name: editItem.name,
      sku: editItem.sku,
      quantity: editItem.quantity,
      unit: editItem.unit,
      min_stock: editItem.minStock,
      supplier: editItem.supplier,
      status: status
    };

    try {
      await apiClient.request({
        method: 'PUT',
        url: `/inventory/${selectedItem.id}`,
        data: updatedData,
        handlers: {
          optimistic: async (ctx: any) => {
            const d = ctx.request.data;
            await ctx.db.execute(
              `UPDATE local_inventory SET 
                name='${d.name}', 
                sku='${d.sku}', 
                quantity=${d.quantity}, 
                unit='${d.unit}', 
                min_stock=${d.min_stock}, 
                supplier='${d.supplier}',
                status='${d.status}',
                _clientMutationId='${ctx.mutationId}' 
               WHERE id=${selectedItem.id}`
            );
          },
          onSuccess: async () => { },
          onFailure: async (ctx: any) => { }
        }
      });
    } catch (e) {
      console.error('[SipNDine] Error updating inventory item locally', e);
    }

    setItems(items.map(item => item.id === selectedItem.id ? { ...item, ...updatedData, minStock: updatedData.min_stock } : item));
    setIsEditItemOpen(false);
    setSelectedItem(null);
  };


  const getStatusColor = (status: string) => {
    switch (status) {
      case 'In Stock':
        return 'bg-emerald-500/20 text-emerald-400';
      case 'Low Stock':
        return 'bg-amber-500/20 text-amber-400';
      case 'Out of Stock':
        return 'bg-red-500/20 text-red-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sku.includes(searchTerm);
    const matchesStatus = statusFilter === 'All Statuses' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleOrderClick = (item: (typeof items)[0]) => {
    setSelectedItem(item);
    setIsOrderModalOpen(true);
  };

  // const stats = [
  //   { label: 'Total Items', value: '124', color: 'text-primary' },
  //   { label: 'Low Stock Items', value: '2', color: 'text-amber-400' },
  //   { label: 'Out of Stock', value: '1', color: 'text-red-400' },
  //   { label: 'Total Value', value: '$8,240', color: 'text-emerald-400' },
  // ];


  const stats = [
    { label: 'Total Items', value: `${items.length}`, color: 'text-primary' },
    { label: 'Low Stock Items', value: `${items.filter(i => i.status === 'Low Stock').length}`, color: 'text-amber-400' },
    { label: 'Out of Stock', value: `${items.filter(i => i.status === 'Out of Stock').length}`, color: 'text-red-400' },
    { label: 'Total Value', value: `$${items.reduce((s, i) => s + i.quantity, 0).toLocaleString()}`, color: 'text-emerald-400' },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Inventory & Stock</h2>
          <p className="text-muted-foreground">Manage supplies, stock levels, and suppliers</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => setIsStockTakeOpen(true)}
            className="bg-border hover:bg-border/80 text-foreground"
          >
            Stock Take
          </Button>
          <Button
            onClick={() => setIsAddItemOpen(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Item
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, i) => (
          <Card key={i} className="p-4 bg-card border-border">
            <p className="text-xs text-muted-foreground mb-1">{stat.label}</p>
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
          </Card>
        ))}
      </div>

      {/* Alerts */}
      <Card className="p-4 bg-amber-500/10 border border-amber-500/30 mb-8 flex items-start gap-3">
        <AlertTriangle className="text-amber-400 flex-shrink-0 mt-1" size={20} />
        <div>
          <p className="text-sm font-semibold text-amber-400">Low Stock Alert</p>
          <p className="text-sm text-amber-300">Tomato Sauce and Vegetables Mix are running low. Consider placing an order.</p>
        </div>
      </Card>

      {/* Search and Filters */}
      <div className="mb-6 flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <input
            type="text"
            placeholder="Search items, SKU..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-card border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 bg-card border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option>All Statuses</option>
          <option>In Stock</option>
          <option>Low Stock</option>
          <option>Out of Stock</option>
        </select>
      </div>

      {/* Items Table */}
      <Card className="p-6 bg-card border-border">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Item Name</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">SKU</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Quantity</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Min Stock</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Supplier</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Status</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => (
                <tr key={item.id} className="border-b border-border hover:bg-border/50">
                  <td className="py-3 px-4 text-sm font-medium text-foreground">{item.name}</td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">{item.sku}</td>
                  <td className="py-3 px-4 text-sm text-foreground">
                    {item.quantity} {item.unit}
                  </td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">{item.minStock}</td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">{item.supplier}</td>
                  <td className="py-3 px-4">
                    <span className={`text-xs font-semibold px-2 py-1 rounded ${getStatusColor(item.status)}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setSelectedItem(item);
                          setIsEditItemOpen(true);
                        }}
                        className="text-primary text-sm font-medium hover:underline"
                      >
                        Edit
                      </button>
                      {item.status !== 'In Stock' && (
                        <button
                          onClick={() => handleOrderClick(item)}
                          className="text-emerald-400 text-sm font-medium hover:underline"
                        >
                          Order
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Order Modal */}
      {selectedItem && (
        <Modal
          isOpen={isOrderModalOpen}
          onClose={() => setIsOrderModalOpen(false)}
          title={`Order Stock - ${selectedItem.name}`}
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setIsOrderModalOpen(false)}
              >
                Cancel
              </Button>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground flex items-center gap-2">
                <ShoppingCart size={16} />
                Place Order
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="p-3 bg-background border border-border rounded-lg">
              <p className="text-xs text-muted-foreground">Supplier</p>
              <p className="text-sm font-semibold text-foreground">{selectedItem.supplier}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Current Stock</p>
                <p className="text-lg font-semibold text-foreground">{selectedItem.quantity} {selectedItem.unit}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Minimum Level</p>
                <p className="text-lg font-semibold text-foreground">{selectedItem.minStock}</p>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Order Quantity
              </label>
              <input
                type="number"
                defaultValue="10"
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Unit Price
              </label>
              <input
                type="number"
                defaultValue="25.00"
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Expected Delivery Date
              </label>
              <input
                type="date"
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </Modal>
      )}

      {/* Stock Take Modal */}
      {isStockTakeOpen && (
        <Modal
          isOpen={isStockTakeOpen}
          onClose={() => setIsStockTakeOpen(false)}
          title="Stock Take"
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setIsStockTakeOpen(false)}
              >
                Cancel
              </Button>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                Complete Stock Take
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="p-4 bg-background border border-border rounded-lg">
              <p className="text-sm font-semibold text-foreground mb-3">Select Items for Stock Count</p>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {items.map((item) => (
                  <label key={item.id} className="flex items-center gap-3 p-2 hover:bg-border/30 rounded cursor-pointer">
                    <input type="checkbox" className="w-4 h-4" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">{item.name}</p>
                      <p className="text-xs text-muted-foreground">Current: {item.quantity} {item.unit}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Stock Take Date</label>
              <input type="date" className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Notes</label>
              <textarea placeholder="Add any notes..." className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" rows={3} />
            </div>
          </div>
        </Modal>
      )}

      {/* Add Item Modal */}
      {isAddItemOpen && (
        <Modal
          isOpen={isAddItemOpen}
          onClose={() => setIsAddItemOpen(false)}
          title="Add New Item"
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setIsAddItemOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleAddItem} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                Add Item
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Item Name</label>
              <input type="text" value={newItem.name} onChange={(e) => setNewItem({ ...newItem, name: e.target.value })} placeholder="e.g., Olive Oil" className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">SKU</label>
              <input type="text" value={newItem.sku} onChange={(e) => setNewItem({ ...newItem, sku: e.target.value })} placeholder="e.g., OIL-001" className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Quantity</label>
                <input type="number" value={newItem.quantity} onChange={(e) => setNewItem({ ...newItem, quantity: Number(e.target.value) })} placeholder="0" className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Unit</label>
                <select value={newItem.unit} onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                  <option value="liters">liters</option>
                  <option value="kg">kg</option>
                  <option value="boxes">boxes</option>
                  <option value="cases">cases</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Minimum Stock Level</label>
              <input type="number" value={newItem.minStock} onChange={(e) => setNewItem({ ...newItem, minStock: Number(e.target.value) })} placeholder="5" className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Supplier</label>
              <input type="text" value={newItem.supplier} onChange={(e) => setNewItem({ ...newItem, supplier: e.target.value })} placeholder="e.g., Fresh Supplies Co." className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
          </div>
        </Modal>
      )}

      {/* Edit Item Modal */}
      {isEditItemOpen && selectedItem && (
        <Modal
          isOpen={isEditItemOpen}
          onClose={() => {
            setIsEditItemOpen(false);
            setSelectedItem(null);
          }}
          title={`Edit Item - ${selectedItem.name}`}
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setIsEditItemOpen(false);
                  setSelectedItem(null);
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleEditItem} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                Save Changes
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Item Name</label>
              <input type="text" value={editItem.name} onChange={(e) => setEditItem({ ...editItem, name: e.target.value })} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">SKU</label>
              <input type="text" value={editItem.sku} onChange={(e) => setEditItem({ ...editItem, sku: e.target.value })} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Quantity</label>
                <input type="number" value={editItem.quantity} onChange={(e) => setEditItem({ ...editItem, quantity: Number(e.target.value) })} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Minimum Stock</label>
                <input type="number" value={editItem.minStock} onChange={(e) => setEditItem({ ...editItem, minStock: Number(e.target.value) })} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Supplier</label>
              <input type="text" value={editItem.supplier} onChange={(e) => setEditItem({ ...editItem, supplier: e.target.value })} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
