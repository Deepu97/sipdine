'use client';

import { useState, useEffect } from 'react';
import apiClient from '../../src/api/apiClient';
import { Plus, Search, Download, CreditCard, Calendar, Eye } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';

export function BillingView() {
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isGenerateBillModalOpen, setIsGenerateBillModalOpen] = useState(false);
  const [isViewBillModalOpen, setIsViewBillModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // const bills = [
  //   { id: 1, billNum: 'BL-2024-001', guest: 'John Smith', room: '101', amount: 450.00, status: 'Paid', date: '2024-02-03' },
  //   { id: 2, billNum: 'BL-2024-002', guest: 'Jane Doe', room: '102', amount: 320.50, status: 'Pending', date: '2024-02-04' },
  //   { id: 3, billNum: 'BL-2024-003', guest: 'Robert Johnson', room: '201', amount: 580.00, status: 'Paid', date: '2024-02-04' },
  //   { id: 4, billNum: 'BL-2024-004', guest: 'Sarah Wilson', room: null, amount: 120.75, status: 'Pending', date: '2024-02-04' },
  //   { id: 5, billNum: 'BL-2024-005', guest: 'Mike Brown', room: '105', amount: 290.00, status: 'Overdue', date: '2024-02-02' },
  // ];

  const [bills, setBills] = useState<any[]>([]);

  useEffect(() => {
    const fetchBills = async () => {
      try {
        const result = await apiClient.get('/bills', {
          strategy: 'cache-first',
          checkLocal: async (db: any) => {
            const res = await db.execute("SELECT * FROM local_bills");
            return res.result || [];
          },
          onServerData: async () => { },
        });
        if (result.data && result.data.length > 0) {
          setBills(result.data.map((b: any) => ({
            id: b.id,
            billNum: b.bill_num || `BL-${b.id}`,
            guest: b.guest || '',
            room: b.room || null,
            amount: Number(b.amount) || 0,
            status: b.status || 'Pending',
            date: b.date || '',
          })));
        }
      } catch (e) {
        console.log('[SipNDine] No billing data');
      }
    };
    fetchBills();
  }, []);

  const [selectedBill, setSelectedBill] = useState<(typeof bills)[0] | null>(null);

  const [newBill, setNewBill] = useState({
    guest: '',
    room: '',
    date: '',
    dueDate: '',
    type: 'Room Charges',
    roomCharges: 0,
    foodBeverage: 0,
    servicesMisc: 0,
    notes: '',
  });

  const estimatedTotal = (newBill.roomCharges || 0) + (newBill.foodBeverage || 0) + (newBill.servicesMisc || 0);

  const handleGenerateBill = async () => {
    if (!newBill.guest) return;

    const billData = {
      guest: newBill.guest,
      room: newBill.room || null,
      amount: estimatedTotal,
      status: 'Pending',
      date: newBill.date || new Date().toISOString().split('T')[0],
      dueDate: newBill.dueDate,
      type: newBill.type,
      notes: newBill.notes
    };

    const tempId = Date.now();
    const optimisticBill = {
      id: tempId,
      billNum: `BL-${tempId}`,
      ...billData
    };

    try {
      await apiClient.request({
        method: 'POST',
        url: '/bills',
        data: billData,
        handlers: {
          optimistic: async (ctx: any) => {
            const d = ctx.request.data;
            await ctx.db.execute(
              `INSERT INTO local_bills (bill_num, guest, room, amount, status, date, _clientMutationId)
               VALUES ('BL-${tempId}', '${d.guest}', '${d.room || ''}', ${d.amount}, 'Pending', '${d.date}', '${ctx.mutationId}')`
            );
          },
          onSuccess: async () => { },
          onFailure: async (ctx: any) => {
            const status = ctx.error?.response?.status ?? 0;
            if (status >= 400 && status < 500) {
              await ctx.db.execute(`DELETE FROM local_bills WHERE _clientMutationId='${ctx.mutationId}'`);
            }
          }
        }
      });
    } catch (e) {
      console.error('[SipNDine] Error generating bill locally');
    }

    setBills([...bills, optimisticBill]);
    setIsGenerateBillModalOpen(false);
    setNewBill({
      guest: '', room: '', date: '', dueDate: '', type: 'Room Charges',
      roomCharges: 0, foodBeverage: 0, servicesMisc: 0, notes: ''
    });
  }; const getStatusColor = (status: string) => {
    switch (status) {
      case 'Paid':
        return 'bg-emerald-500/20 text-emerald-400';
      case 'Pending':
        return 'bg-amber-500/20 text-amber-400';
      case 'Overdue':
        return 'bg-red-500/20 text-red-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  const filteredBills = bills.filter((bill) => {
    const matchesSearch =
      bill.billNum.includes(searchTerm) ||
      bill.guest.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All Status' || bill.status === statusFilter;

    let matchesDateRange = true;
    if (startDate || endDate) {
      const billDate = new Date(bill.date);
      if (startDate) {
        const start = new Date(startDate);
        matchesDateRange = billDate >= start;
      }
      if (endDate) {
        const end = new Date(endDate);
        matchesDateRange = matchesDateRange && billDate <= end;
      }
    }

    return matchesSearch && matchesStatus && matchesDateRange;
  });

  const handlePayment = (bill: (typeof bills)[0]) => {
    setSelectedBill(bill);
    setIsPaymentModalOpen(true);
  };

  // const stats = [
  //   { label: 'Today\'s Revenue', value: '$1,840.50', color: 'text-emerald-400' },
  //   { label: 'Pending Amount', value: '$440.75', color: 'text-amber-400' },
  //   { label: 'Overdue Bills', value: '$290.00', color: 'text-red-400' },
  //   { label: 'Average Bill', value: '$328.25', color: 'text-primary' },
  // ];

  const stats = [
    { label: "Today's Revenue", value: `$${bills.filter(b => b.status === 'Paid').reduce((s, b) => s + b.amount, 0).toFixed(2)}`, color: 'text-emerald-400' },
    { label: 'Pending Amount', value: `$${bills.filter(b => b.status === 'Pending').reduce((s, b) => s + b.amount, 0).toFixed(2)}`, color: 'text-amber-400' },
    { label: 'Overdue Bills', value: `$${bills.filter(b => b.status === 'Overdue').reduce((s, b) => s + b.amount, 0).toFixed(2)}`, color: 'text-red-400' },
    { label: 'Average Bill', value: `$${bills.length > 0 ? (bills.reduce((s, b) => s + b.amount, 0) / bills.length).toFixed(2) : '0.00'}`, color: 'text-primary' },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Billing & Payments</h2>
          <p className="text-muted-foreground">Manage invoices, payments, and transactions</p>
        </div>
        <Button
          onClick={() => setIsGenerateBillModalOpen(true)}
          className="bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          <Plus className="w-4 h-4 mr-2" />
          Generate Bill
        </Button>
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

      {/* Search and Filters */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <input
            type="text"
            placeholder="Bill number, guest name..."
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
          <option>All Status</option>
          <option>Paid</option>
          <option>Pending</option>
          <option>Overdue</option>
        </select>
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-card border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-card border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {/* Bills Table */}
      <Card className="p-6 bg-card border-border">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Bill Number</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Guest Name</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Room</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Amount</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Date</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Status</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredBills.map((bill) => (
                <tr key={bill.id} className="border-b border-border hover:bg-border/50">
                  <td className="py-3 px-4 text-sm font-medium text-primary">{bill.billNum}</td>
                  <td className="py-3 px-4 text-sm text-foreground">{bill.guest}</td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">{bill.room || 'N/A'}</td>
                  <td className="py-3 px-4 text-sm font-semibold text-foreground">${bill.amount.toFixed(2)}</td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">{bill.date}</td>
                  <td className="py-3 px-4">
                    <span className={`text-xs font-semibold px-2 py-1 rounded ${getStatusColor(bill.status)}`}>
                      {bill.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setSelectedBill(bill);
                          setIsViewBillModalOpen(true);
                        }}
                        className="text-primary text-sm font-medium hover:underline flex items-center gap-1"
                      >
                        <Eye size={14} />
                        View
                      </button>
                      {bill.status !== 'Paid' && (
                        <button
                          onClick={() => handlePayment(bill)}
                          className="text-emerald-400 text-sm font-medium hover:underline"
                        >
                          Collect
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

      {/* View Bill Modal */}
      {selectedBill && isViewBillModalOpen && (
        <Modal
          isOpen={isViewBillModalOpen}
          onClose={() => {
            setIsViewBillModalOpen(false);
            setSelectedBill(null);
          }}
          title={`Bill Details - ${selectedBill.billNum}`}
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setIsViewBillModalOpen(false);
                  setSelectedBill(null);
                }}
              >
                Close
              </Button>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground flex items-center gap-2">
                <Download size={16} />
                Download PDF
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            {/* Bill Header */}
            <div className="p-4 bg-background border border-border rounded-lg">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-xs text-muted-foreground">Bill Number</p>
                  <p className="text-lg font-bold text-foreground">{selectedBill.billNum}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Date</p>
                  <p className="text-lg font-bold text-foreground">{selectedBill.date}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Guest Name</p>
                  <p className="text-sm font-medium text-foreground">{selectedBill.guest}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Room Number</p>
                  <p className="text-sm font-medium text-foreground">{selectedBill.room || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Bill Items */}
            <div className="p-4 bg-background border border-border rounded-lg">
              <h4 className="text-sm font-semibold text-foreground mb-3">Bill Items</h4>
              <div className="space-y-2 mb-4 pb-4 border-b border-border/30">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Room Charges</span>
                  <span className="text-foreground font-medium">${((selectedBill.amount / 1.1) * 0.5).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Food & Beverage</span>
                  <span className="text-foreground font-medium">${((selectedBill.amount / 1.1) * 0.35).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Services & Misc</span>
                  <span className="text-foreground font-medium">${((selectedBill.amount / 1.1) * 0.15).toFixed(2)}</span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-foreground">Subtotal</span>
                  <span className="text-foreground font-semibold">${(selectedBill.amount / 1.1).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax (10%)</span>
                  <span className="text-foreground font-medium">${(selectedBill.amount - (selectedBill.amount / 1.1)).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg border-t border-border/30 pt-2">
                  <span className="font-bold text-foreground">Total</span>
                  <span className="font-bold text-primary text-lg">${selectedBill.amount.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Bill Status */}
            <div className="p-4 bg-background border border-border rounded-lg">
              <p className="text-xs text-muted-foreground mb-2">Bill Status</p>
              <div className="flex items-center justify-between">
                <span className={`text-xs font-semibold px-3 py-1 rounded ${getStatusColor(selectedBill.status)}`}>
                  {selectedBill.status}
                </span>
                {selectedBill.status === 'Paid' && (
                  <p className="text-xs text-emerald-400">Paid on 2024-02-04</p>
                )}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Payment Modal */}
      {selectedBill && isPaymentModalOpen && (
        <Modal
          isOpen={isPaymentModalOpen}
          onClose={() => {
            setIsPaymentModalOpen(false);
            setSelectedBill(null);
          }}
          title={`Process Payment - ${selectedBill.billNum}`}
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setIsPaymentModalOpen(false)}
              >
                Cancel
              </Button>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground flex items-center gap-2">
                <CreditCard size={16} />
                Process Payment
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="p-4 bg-background border border-border rounded-lg">
              <p className="text-sm text-muted-foreground">Bill Amount</p>
              <p className="text-3xl font-bold text-foreground">${selectedBill.amount.toFixed(2)}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Payment Method
              </label>
              <select className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                <option>Credit Card</option>
                <option>Debit Card</option>
                <option>Cash</option>
                <option>Bank Transfer</option>
                <option>Mobile Payment</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Card Number
              </label>
              <input
                type="text"
                placeholder="1234 5678 9012 3456"
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Expiry Date
                </label>
                <input
                  type="text"
                  placeholder="MM/YY"
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  CVV
                </label>
                <input
                  type="text"
                  placeholder="123"
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Generate Bill Modal */}
      <Modal
        isOpen={isGenerateBillModalOpen}
        onClose={() => setIsGenerateBillModalOpen(false)}
        title="Generate New Bill"
        footer={
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setIsGenerateBillModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleGenerateBill}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              Generate Bill
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Guest Name
            </label>
            <input
              type="text"
              value={newBill.guest}
              onChange={(e) => setNewBill({ ...newBill, guest: e.target.value })}
              placeholder="Enter guest name"
              className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Room Number
            </label>
            <select
              value={newBill.room}
              onChange={(e) => setNewBill({ ...newBill, room: e.target.value })}
              className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select Room</option>
              <option value="101">101</option>
              <option value="102">102</option>
              <option value="103">103</option>
              <option value="104">104</option>
              <option value="105">105</option>
              <option value="201">201</option>
              <option value="202">202</option>
              <option value="203">203</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Bill Date
              </label>
              <input
                type="date"
                value={newBill.date}
                onChange={(e) => setNewBill({ ...newBill, date: e.target.value })}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={newBill.dueDate}
                onChange={(e) => setNewBill({ ...newBill, dueDate: e.target.value })}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Bill Type
            </label>
            <select
              value={newBill.type}
              onChange={(e) => setNewBill({ ...newBill, type: e.target.value })}
              className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="Room Charges">Room Charges</option>
              <option value="Restaurant Bill">Restaurant Bill</option>
              <option value="Combined Bill">Combined Bill</option>
            </select>
          </div>

          <div className="p-3 bg-background border border-border rounded-lg">
            <h4 className="text-sm font-semibold text-foreground mb-3">Add Items</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Room Charges</span>
                <input
                  type="number"
                  value={newBill.roomCharges || ''}
                  onChange={(e) => setNewBill({ ...newBill, roomCharges: Number(e.target.value) })}
                  placeholder="0.00"
                  className="w-24 px-2 py-1 bg-card border border-border rounded text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Food & Beverage</span>
                <input
                  type="number"
                  value={newBill.foodBeverage || ''}
                  onChange={(e) => setNewBill({ ...newBill, foodBeverage: Number(e.target.value) })}
                  placeholder="0.00"
                  className="w-24 px-2 py-1 bg-card border border-border rounded text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Services & Misc</span>
                <input
                  type="number"
                  value={newBill.servicesMisc || ''}
                  onChange={(e) => setNewBill({ ...newBill, servicesMisc: Number(e.target.value) })}
                  placeholder="0.00"
                  className="w-24 px-2 py-1 bg-card border border-border rounded text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="border-t border-border/30 pt-2 flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">Estimated Total</span>
                <span className="text-sm font-bold text-primary">${estimatedTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Notes
            </label>
            <textarea
              value={newBill.notes}
              onChange={(e) => setNewBill({ ...newBill, notes: e.target.value })}
              placeholder="Add any notes or special instructions"
              className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              rows={3}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
