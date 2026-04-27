'use client';

import { useState } from 'react';
import { Download, Calendar, TrendingUp, BarChart3, PieChart, ChevronDown, ChevronRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal'; // Import Modal component

export function ReportsView() {
  const [reportType, setReportType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [selectedReportType, setSelectedReportType] = useState('');

  const roomOperationsReports = [
    { title: 'Check-in List', description: 'Today\'s check-ins, time slots, room assignments' },
    { title: 'Checkout List', description: 'Today\'s checkouts, final billing, departure times' },
    { title: 'Reservation List', description: 'All active reservations, rates, guest info' },
    { title: 'No Show List', description: 'No-show reservations, impact analysis, recovery' },
    { title: 'Temp Room List', description: 'Temporary bookings, one-night stands, short stays' },
    { title: 'Cancelled Reservation List', description: 'Cancelled bookings, reasons, impact on revenue' },
    { title: 'Pending Folios', description: 'Unpaid bills, outstanding amounts, follow-up needed' },
    { title: 'Booking Deposit Tracker', description: 'Advance deposits received, pending collections' },
    { title: 'Payment Tracker', description: 'Payment status, collection history, late payments' },
    { title: 'Guest In-House List', description: 'Currently occupied rooms, guest names, duration' },
    { title: 'Guest Look-up', description: 'Search guest history, previous stays, preferences' },
    { title: 'House Stats', description: 'Occupancy percentage, ADR, RevPAR, room status' },
    { title: 'Tariff Chart', description: 'Room rates by type, season, special rates' },
    { title: 'Accounts', description: 'Corporate accounts, group bookings, credit status' },
  ];

  const reports = [
    {
      title: 'Daily Revenue Report',
      description: 'Total revenue, breakdown by department, payment methods',
      lastGenerated: '2024-02-04 11:30 AM',
      frequency: 'Daily',
      actions: ['View', 'Download'],
    },
    {
      title: 'Occupancy Report',
      description: 'Room occupancy rates, guest profiles, booking trends',
      lastGenerated: '2024-02-04 11:00 AM',
      frequency: 'Daily',
      actions: ['View', 'Download'],
    },
    {
      title: 'Sales Analysis',
      description: 'POS sales, popular items, sales by hour, meal period analysis',
      lastGenerated: '2024-02-03 09:00 AM',
      frequency: 'Daily',
      actions: ['View', 'Download'],
    },
    {
      title: 'Inventory Movement',
      description: 'Stock intake, usage rates, supplier performance, waste tracking',
      lastGenerated: '2024-02-01 08:00 AM',
      frequency: 'Weekly',
      actions: ['View', 'Download'],
    },
    {
      title: 'Staff Performance',
      description: 'Attendance, productivity, schedules, training records',
      lastGenerated: '2024-01-31 05:00 PM',
      frequency: 'Weekly',
      actions: ['View', 'Download'],
    },
    {
      title: 'Guest Segmentation',
      description: 'Guest demographics, location analysis, repeat guest analysis',
      lastGenerated: '2024-01-28 10:00 AM',
      frequency: 'Monthly',
      actions: ['View', 'Download'],
    },
  ];

  const keyMetrics = [
    { label: 'Monthly Revenue', value: '$32,450', change: '+8% vs last month', color: 'text-emerald-400' },
    { label: 'Avg Room Rate', value: '$165', change: '+5% vs last month', color: 'text-primary' },
    { label: 'Guest Satisfaction', value: '4.6/5', change: '+0.2 vs last month', color: 'text-cyan-400' },
    { label: 'Avg Check Size', value: '$42.50', change: '+12% vs last month', color: 'text-amber-400' },
  ];

  const getReportData = (type: string) => {
    switch (type) {
      case 'Check-in List':
        return {
          title: 'Today\'s Check-ins',
          data: [
            { time: '10:00 AM', guest: 'John Smith', room: '101', status: 'Checked-in' },
            { time: '11:30 AM', guest: 'Sarah Johnson', room: '205', status: 'Expected' },
            { time: '02:00 PM', guest: 'Mike Davis', room: '312', status: 'Checked-in' },
          ]
        };
      case 'Checkout List':
        return {
          title: 'Today\'s Checkouts',
          data: [
            { time: '11:00 AM', guest: 'Alice Brown', room: '102', amount: '$450' },
            { time: '11:15 AM', guest: 'Bob Wilson', room: '203', amount: '$620' },
            { time: '12:00 PM', guest: 'Carol White', room: '305', amount: '$580' },
          ]
        };
      case 'Reservation List':
        return {
          title: 'Active Reservations',
          data: [
            { date: '2024-02-05 to 02-08', guest: 'Robert Taylor', room: '401', rate: '$180/night' },
            { date: '2024-02-06 to 02-10', guest: 'Jennifer Lee', room: '502', rate: '$220/night' },
            { date: '2024-02-07 to 02-12', guest: 'David Miller', room: '603', rate: '$200/night' },
          ]
        };
      case 'Pending Folios':
        return {
          title: 'Unpaid Bills',
          data: [
            { room: '101', guest: 'Emma Stone', amount: '$890', days: '2 days' },
            { room: '205', guest: 'Chris Evans', amount: '$1,240', days: '4 days' },
            { room: '312', guest: 'Scarlett Johnson', amount: '$650', days: '1 day' },
          ]
        };
      case 'House Stats':
        return {
          title: 'Hotel Statistics',
          stats: [
            { label: 'Occupancy Rate', value: '78%' },
            { label: 'ADR (Avg Daily Rate)', value: '$185' },
            { label: 'RevPAR', value: '$144' },
            { label: 'Rooms Available', value: '22 of 100' },
          ]
        };
      default:
        return { title: selectedReportType, data: [] };
    }
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Reports & Analytics</h2>
        <p className="text-muted-foreground">Generate and analyze business insights</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {keyMetrics.map((metric, i) => (
          <Card key={i} className="p-4 bg-card border-border">
            <p className="text-xs text-muted-foreground mb-1">{metric.label}</p>
            <p className={`text-2xl font-bold ${metric.color}`}>{metric.value}</p>
            <p className="text-xs text-muted-foreground mt-2">{metric.change}</p>
          </Card>
        ))}
      </div>

      {/* Report Generator */}
      <Card className="p-6 bg-card border-border mb-8">
        <h3 className="text-lg font-semibold text-foreground mb-4">Generate Custom Report</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="px-4 py-2 bg-border border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option>Select Report Type</option>
            <option>Revenue Report</option>
            <option>Occupancy Report</option>
            <option>Sales Report</option>
            <option>Inventory Report</option>
          </select>

          <div className="flex gap-2 items-center">
            <Calendar className="text-muted-foreground" size={18} />
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-4 py-2 bg-border border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex gap-2 items-center">
            <Calendar className="text-muted-foreground" size={18} />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-4 py-2 bg-border border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
            Generate Report
          </Button>
        </div>
      </Card>

      {/* Room Operations Menu */}
      <div className="mb-8">
        <div
          onClick={() => setExpandedMenu(expandedMenu === 'roomops' ? null : 'roomops')}
          className="p-4 bg-primary/10 border border-primary/20 rounded-lg cursor-pointer hover:bg-primary/20 transition-colors flex items-center justify-between"
        >
          <div>
            <h3 className="text-lg font-semibold text-foreground">Room Operations</h3>
            <p className="text-sm text-muted-foreground">Check-in, checkout, reservations & occupancy tracking</p>
          </div>
          {expandedMenu === 'roomops' ? (
            <ChevronDown className="w-6 h-6 text-primary" />
          ) : (
            <ChevronRight className="w-6 h-6 text-primary" />
          )}
        </div>

        {expandedMenu === 'roomops' && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {roomOperationsReports.map((report, index) => (
              <button
                key={index}
                onClick={() => {
                  setSelectedReportType(report.title);
                  setIsReportModalOpen(true);
                }}
                className="p-3 bg-background border border-border rounded-lg hover:border-primary/50 hover:bg-primary/5 transition-all text-left"
              >
                <p className="text-sm font-medium text-foreground">{report.title}</p>
                <p className="text-xs text-muted-foreground mt-1">{report.description}</p>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Available Reports */}
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">Available Reports</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {reports.map((report, index) => (
            <Card key={index} className="p-6 bg-card border-border hover:border-primary/50 transition-colors">
              <div className="mb-4">
                <h4 className="text-base font-semibold text-foreground mb-1">{report.title}</h4>
                <p className="text-sm text-muted-foreground">{report.description}</p>
              </div>

              <div className="mb-4 p-3 bg-border rounded-lg flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Last Generated</p>
                  <p className="text-sm text-foreground font-medium">{report.lastGenerated}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Frequency</p>
                  <p className="text-sm text-primary font-medium">{report.frequency}</p>
                </div>
              </div>

              <div className="flex gap-2">
                <button className="flex-1 py-2 px-3 bg-border text-foreground rounded text-sm font-medium hover:bg-border/80 flex items-center justify-center gap-2">
                  <TrendingUp size={14} />
                  View
                </button>
                <button className="flex-1 py-2 px-3 bg-primary/20 text-primary rounded text-sm font-medium hover:bg-primary/30 flex items-center justify-center gap-2">
                  <Download size={14} />
                  Download
                </button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Analytics Section */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trend */}
        <Card className="p-6 bg-card border-border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground">Revenue Trend</h3>
            <BarChart3 className="text-primary" size={20} />
          </div>
          <div className="h-64 bg-background rounded-lg flex items-center justify-center border border-border/50">
            <div className="text-center">
              <BarChart3 className="mx-auto text-muted-foreground mb-2" size={40} />
              <p className="text-sm text-muted-foreground">Monthly revenue data</p>
              <p className="text-xs text-muted-foreground mt-1">Select date range to display</p>
            </div>
          </div>
        </Card>

        {/* Occupancy Trend */}
        <Card className="p-6 bg-card border-border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground">Occupancy Trend</h3>
            <PieChart className="text-accent" size={20} />
          </div>
          <div className="h-64 bg-background rounded-lg flex items-center justify-center border border-border/50">
            <div className="text-center">
              <PieChart className="mx-auto text-muted-foreground mb-2" size={40} />
              <p className="text-sm text-muted-foreground">Monthly occupancy data</p>
              <p className="text-xs text-muted-foreground mt-1">Select date range to display</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Additional Charts */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Performance */}
        <Card className="p-6 bg-card border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Department Performance</h3>
          <div className="space-y-3">
            {[
              { name: 'Front Office', revenue: '$12,450', percentage: 38 },
              { name: 'Restaurant', revenue: '$10,800', percentage: 33 },
              { name: 'Room Service', revenue: '$6,200', percentage: 19 },
              { name: 'Events', revenue: '$3,000', percentage: 10 },
            ].map((dept, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{dept.name}</p>
                  <div className="w-full bg-border rounded-full h-2 mt-1">
                    <div
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{ width: `${dept.percentage}%` }}
                    />
                  </div>
                </div>
                <div className="text-right ml-4">
                  <p className="text-sm font-semibold text-foreground">{dept.revenue}</p>
                  <p className="text-xs text-muted-foreground">{dept.percentage}%</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Top Items */}
        <Card className="p-6 bg-card border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Top Selling Items</h3>
          <div className="space-y-3">
            {[
              { name: 'Grilled Salmon', sales: '234 units', revenue: '$5,602' },
              { name: 'Pasta Carbonara', sales: '189 units', revenue: '$3,595' },
              { name: 'Caesar Salad', sales: '156 units', revenue: '$2,028' },
              { name: 'Premium Wine', sales: '98 units', revenue: '$1,470' },
            ].map((item, idx) => (
              <div key={idx} className="p-3 bg-border rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.sales}</p>
                  </div>
                  <p className="text-sm font-semibold text-primary">{item.revenue}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Report Modal */}
      {isReportModalOpen && (
        <Modal
          isOpen={isReportModalOpen}
          onClose={() => {
            setIsReportModalOpen(false);
            setSelectedReportType('');
          }}
          title={`Report: ${selectedReportType}`}
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setIsReportModalOpen(false);
                  setSelectedReportType('');
                }}
              >
                Close
              </Button>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                Download PDF
              </Button>
            </div>
          }
        >
          {(() => {
            const reportData = getReportData(selectedReportType);
            return (
              <div className="space-y-4">
                <div className="p-4 bg-background border border-border rounded-lg">
                  <h3 className="font-semibold text-foreground mb-3">{reportData.title}</h3>
                  
                  {reportData.stats && (
                    <div className="grid grid-cols-2 gap-3">
                      {reportData.stats.map((stat, idx) => (
                        <div key={idx} className="p-3 bg-card rounded">
                          <p className="text-xs text-muted-foreground">{stat.label}</p>
                          <p className="text-lg font-bold text-primary">{stat.value}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {reportData.data && reportData.data.length > 0 && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border">
                            {Object.keys(reportData.data[0]).map((key) => (
                              <th key={key} className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground">
                                {key.charAt(0).toUpperCase() + key.slice(1)}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {reportData.data.map((row, idx) => (
                            <tr key={idx} className="border-b border-border/50">
                              {Object.values(row).map((val, colIdx) => (
                                <td key={colIdx} className="py-2 px-3 text-foreground">
                                  {String(val)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="p-3 bg-border/30 rounded-lg text-xs text-muted-foreground">
                  <p>Generated: {new Date().toLocaleString()}</p>
                </div>
              </div>
            );
          })()}
        </Modal>
      )}
    </div>
  );
}
