'use client';

import { useState, useEffect } from 'react';
import apiClient from '../../src/api/apiClient';
import { Plus, Search, Mail, Phone, Clock, Award } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';

export function EmployeesView() {
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  //const [selectedEmployee, setSelectedEmployee] = useState<(typeof employees)[0] | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All Departments');
  const [newEmployee, setNewEmployee] = useState({ firstName: '', lastName: '', email: '', password: '', phone: '', department: 'Front Office', role: '', status: 'Active' });

  // const employees = [
  //   { id: 1, name: 'John Smith', role: 'Front Desk Manager', department: 'Front Office', email: 'john@sipdine.com', phone: '555-0101', status: 'Active' },
  //   { id: 2, name: 'Sarah Johnson', role: 'Head Chef', department: 'Kitchen', email: 'sarah@sipdine.com', phone: '555-0102', status: 'Active' },
  //   { id: 3, name: 'Mike Wilson', role: 'Server', department: 'Restaurant', email: 'mike@sipdine.com', phone: '555-0103', status: 'Active' },
  //   { id: 4, name: 'Lisa Brown', role: 'Inventory Manager', department: 'Operations', email: 'lisa@sipdine.com', phone: '555-0104', status: 'On Leave' },
  //   { id: 5, name: 'Robert Davis', role: 'Housekeeping Supervisor', department: 'Housekeeping', email: 'robert@sipdine.com', phone: '555-0105', status: 'Active' },
  //   { id: 6, name: 'Emma Martinez', role: 'Receptionist', department: 'Front Office', email: 'emma@sipdine.com', phone: '555-0106', status: 'Active' },
  // ];


  const [employees, setEmployees] = useState<any[]>([]);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const result = await apiClient.get('/employees', {
          strategy: 'cache-first',
          checkLocal: async (db: any) => {
            const res = await db.execute("SELECT * FROM local_employees");
            return res.result || [];
          },
          onServerData: async () => { },
        });
        if (result.data && result.data.length > 0) {
          setEmployees(result.data.map((e: any) => ({
            id: e.id,
            name: e.name || '',
            role: e.role || '',
            department: e.department || '',
            email: e.email || '',
            phone: e.phone || '',
            status: e.status || 'Active',
          })));
        }
      } catch (e) {
        console.log('[SipNDine] No employee data');
      }
    };
    fetchEmployees();
  }, [isAddModalOpen]);


  const [selectedEmployee, setSelectedEmployee] = useState<(typeof employees)[0] | null>(null);
  const [editEmployee, setEditEmployee] = useState({ firstName: '', lastName: '', email: '', password: '', phone: '', department: '', role: '', status: '' });

  // Update edit state when an employee is selected for editing
  useEffect(() => {
    if (selectedEmployee && isEditModalOpen) {
      // Load existing password from localStorage
      let existingPassword = '';
      try {
        const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
        const match = registeredUsers.find((u: any) => u.email === selectedEmployee.email);
        if (match) existingPassword = match.password;
      } catch (e) { }

      setEditEmployee({
        firstName: selectedEmployee.name.split(' ')[0] || '',
        lastName: selectedEmployee.name.split(' ').slice(1).join(' ') || '',
        email: selectedEmployee.email,
        password: existingPassword,
        phone: selectedEmployee.phone,
        department: selectedEmployee.department,
        role: selectedEmployee.role,
        status: selectedEmployee.status,
      });
    }
  }, [selectedEmployee, isEditModalOpen]);

  const handleAddEmployee = async () => {
    if (!newEmployee.firstName || !newEmployee.lastName || !newEmployee.email || !newEmployee.password || !newEmployee.role) return;

    const employeeData = {
      name: `${newEmployee.firstName} ${newEmployee.lastName}`,
      role: newEmployee.role,
      department: newEmployee.department,
      email: newEmployee.email,
      password: newEmployee.password,
      phone: newEmployee.phone,
      status: newEmployee.status,
    };

    // Save employee credentials to localStorage for login
    try {
      const existingUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
      const alreadyExists = existingUsers.some((u: any) => u.email === newEmployee.email);
      if (!alreadyExists) {
        existingUsers.push({
          email: newEmployee.email,
          password: newEmployee.password,
          name: employeeData.name,
          role: employeeData.role,
          department: employeeData.department,
        });
        localStorage.setItem('registeredUsers', JSON.stringify(existingUsers));
      }
    } catch (e) {
      console.error('[SipNDine] Error saving credentials');
    }

    const tempId = Date.now();
    const optimisticEmployee = { id: tempId, ...employeeData };

    try {
      await apiClient.request({
        method: 'POST',
        url: '/employees',
        data: employeeData,
        handlers: {
          optimistic: async (ctx: any) => {
            const d = ctx.request.data;
            await ctx.db.execute(
              `INSERT INTO local_employees (name, role, department, email, password, phone, status, _clientMutationId)
               VALUES ('${d.name}', '${d.role}', '${d.department}', '${d.email}', '${d.password}', '${d.phone}', '${d.status}', '${ctx.mutationId}')`
            );
          },
          onSuccess: async () => { },
          onFailure: async (ctx: any) => {
            const status = ctx.error?.response?.status ?? 0;
            if (status >= 400 && status < 500) {
              await ctx.db.execute(`DELETE FROM local_employees WHERE _clientMutationId='${ctx.mutationId}'`);
            }
          }
        }
      });
    } catch (e) {
      console.error('[SipNDine] Error saving employee locally');
    }

    setEmployees([...employees, optimisticEmployee]);
    setIsAddModalOpen(false);
    setNewEmployee({ firstName: '', lastName: '', email: '', password: '', phone: '', department: 'Front Office', role: '', status: 'Active' });
  };



  const handleEditEmployee = async () => {
    if (!selectedEmployee || !editEmployee.firstName || !editEmployee.lastName || !editEmployee.email || !editEmployee.role) return;

    const updatedData = {
      name: `${editEmployee.firstName} ${editEmployee.lastName}`,
      role: editEmployee.role,
      department: editEmployee.department,
      email: editEmployee.email,
      phone: editEmployee.phone,
      status: editEmployee.status,
    };

    try {
      await apiClient.request({
        method: 'PUT',
        url: `/employees/${selectedEmployee.id}`,
        data: updatedData,
        handlers: {
          optimistic: async (ctx: any) => {
            const d = ctx.request.data;
            await ctx.db.execute(
              `UPDATE local_employees SET 
                name='${d.name}', 
                role='${d.role}', 
                department='${d.department}', 
                email='${d.email}', 
                password='${d.password}',
                phone='${d.phone}', 
                status='${d.status}',
                _clientMutationId='${ctx.mutationId}' 
               WHERE id=${selectedEmployee.id}`
            );
          },
          onSuccess: async () => { },
          onFailure: async (ctx: any) => {
            // Basic rollback could go here if needed
          }
        }
      });
    } catch (e) {
      console.error('[SipNDine] Error updating employee locally', e);
    }

    setEmployees(employees.map(emp => emp.id === selectedEmployee.id ? { ...emp, id: emp.id, ...updatedData } : emp));

    // Update password in localStorage if changed
    if (editEmployee.password) {
      try {
        const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
        const userIndex = registeredUsers.findIndex((u: any) => u.email === selectedEmployee.email);
        if (userIndex >= 0) {
          registeredUsers[userIndex].password = editEmployee.password;
          registeredUsers[userIndex].name = updatedData.name;
          registeredUsers[userIndex].email = updatedData.email;
          registeredUsers[userIndex].role = updatedData.role;
          registeredUsers[userIndex].department = updatedData.department;
          localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));
        }
      } catch (e) {
        console.error('[SipNDine] Error updating credentials');
      }
    }

    setIsEditModalOpen(false);
    setSelectedEmployee(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active':
        return 'bg-emerald-500/20 text-emerald-400';
      case 'On Leave':
        return 'bg-amber-500/20 text-amber-400';
      case 'Inactive':
        return 'bg-red-500/20 text-red-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch =
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.role.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = departmentFilter === 'All Departments' || emp.department === departmentFilter;
    return matchesSearch && matchesDept;
  });

  const handleViewProfile = (emp: (typeof employees)[0]) => {
    setSelectedEmployee(emp);
    setIsProfileModalOpen(true);
  };

  // const stats = [
  //   { label: 'Total Employees', value: '24', color: 'text-primary' },
  //   { label: 'On Duty', value: '20', color: 'text-emerald-400' },
  //   { label: 'On Leave', value: '2', color: 'text-amber-400' },
  //   { label: 'Departments', value: '6', color: 'text-cyan-400' },
  // ];

  const stats = [
    { label: 'Total Employees', value: `${employees.length}`, color: 'text-primary' },
    { label: 'On Duty', value: `${employees.filter(e => e.status === 'Active').length}`, color: 'text-emerald-400' },
    { label: 'On Leave', value: `${employees.filter(e => e.status === 'On Leave').length}`, color: 'text-amber-400' },
    { label: 'Departments', value: `${new Set(employees.map(e => e.department)).size}`, color: 'text-cyan-400' },
  ];


  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Employee Management</h2>
          <p className="text-muted-foreground">Manage staff information and assignments</p>
        </div>
        <Button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Employee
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
      <div className="mb-6 flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <input
            type="text"
            placeholder="Search by name, role, or department..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-card border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <select
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          className="px-4 py-2 bg-card border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option>All Departments</option>
          <option>Front Office</option>
          <option>Kitchen</option>
          <option>Restaurant</option>
          <option>Operations</option>
          <option>Housekeeping</option>
        </select>
      </div>

      {/* Employees Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {filteredEmployees.map((employee) => (
          <Card key={employee.id} className="p-6 bg-card border-border hover:border-primary/50 transition-colors">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold">
                {employee.name.split(' ').map((n: any) => n[0]).join('')}
              </div>
              <span className={`text-xs font-semibold px-2 py-1 rounded ${getStatusColor(employee.status)}`}>
                {employee.status}
              </span>
            </div>

            <h3 className="text-lg font-semibold text-foreground mb-1">{employee.name}</h3>
            <p className="text-sm text-muted-foreground mb-3">{employee.role}</p>
            <p className="text-xs text-muted-foreground mb-4">Dept: {employee.department}</p>

            <div className="space-y-2 border-t border-border pt-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail size={14} />
                <a href={`mailto:${employee.email}`} className="text-primary hover:underline">{employee.email}</a>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Phone size={14} />
                <a href={`tel:${employee.phone}`} className="text-primary hover:underline">{employee.phone}</a>
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button
                onClick={() => handleViewProfile(employee)}
                className="flex-1 py-2 px-3 bg-border text-foreground rounded text-sm font-medium hover:bg-border/80"
              >
                View Profile
              </button>
              <button
                onClick={() => {
                  setSelectedEmployee(employee);
                  setIsEditModalOpen(true);
                }}
                className="flex-1 py-2 px-3 bg-primary/20 text-primary rounded text-sm font-medium hover:bg-primary/30"
              >
                Edit
              </button>
            </div>
          </Card>
        ))}
      </div>

      {/* Profile Modal */}
      {selectedEmployee && (
        <Modal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          title={selectedEmployee.name}
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setIsProfileModalOpen(false)}
              >
                Close
              </Button>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground"

                onClick={() => { setIsProfileModalOpen(false); setIsEditModalOpen(true); }}>
                Edit Profile
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="p-4 bg-background border border-border rounded-lg">
              <p className="text-xs text-muted-foreground mb-1">Position</p>
              <p className="text-lg font-semibold text-foreground">{selectedEmployee.role}</p>
              <p className="text-sm text-muted-foreground">{selectedEmployee.department}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Status</p>
                <p className={`text-sm font-semibold px-2 py-1 rounded w-fit ${getStatusColor(selectedEmployee.status)}`}>
                  {selectedEmployee.status}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Joined</p>
                <p className="text-sm font-semibold text-foreground">Jan 15, 2023</p>
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <h4 className="font-semibold text-foreground mb-3">Contact Information</h4>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Mail size={16} className="text-muted-foreground" />
                  <a href={`mailto:${selectedEmployee.email}`} className="text-primary hover:underline">
                    {selectedEmployee.email}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Phone size={16} className="text-muted-foreground" />
                  <a href={`tel:${selectedEmployee.phone}`} className="text-primary hover:underline">
                    {selectedEmployee.phone}
                  </a>
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <Clock size={16} />
                Attendance & Hours
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Hours This Month</span>
                  <span className="font-semibold text-foreground">168</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Attendance Rate</span>
                  <span className="font-semibold text-emerald-400">96%</span>
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <Award size={16} />
                Performance
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Rating</span>
                  <span className="font-semibold text-foreground">4.5/5.0</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Last Review</span>
                  <span className="font-semibold text-foreground">Dec 20, 2024</span>
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Add Employee Modal */}
      {isAddModalOpen && (
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Add New Employee"
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setIsAddModalOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleAddEmployee} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                Add Employee
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">First Name</label>
                <input type="text" value={newEmployee.firstName} onChange={(e) => setNewEmployee({ ...newEmployee, firstName: e.target.value })} placeholder="John" className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Last Name</label>
                <input type="text" value={newEmployee.lastName} onChange={(e) => setNewEmployee({ ...newEmployee, lastName: e.target.value })} placeholder="Smith" className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Email</label>
              <input type="email" autoComplete="off" value={newEmployee.email} onChange={(e) => setNewEmployee({ ...newEmployee, email: e.target.value })} placeholder="john@sipdine.com" className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Password</label>
              <input type="password" autoComplete="new-password" value={newEmployee.password} onChange={(e) => setNewEmployee({ ...newEmployee, password: e.target.value })} placeholder="password" className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Phone</label>
              <input type="tel" value={newEmployee.phone} onChange={(e) => setNewEmployee({ ...newEmployee, phone: e.target.value })} placeholder="+1 (555) 000-0000" className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Department</label>
                <select value={newEmployee.department} onChange={(e) => setNewEmployee({ ...newEmployee, department: e.target.value })} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                  <option value="Front Office">Front Office</option>
                  <option value="Kitchen">Kitchen</option>
                  <option value="Restaurant">Restaurant</option>
                  <option value="Operations">Operations</option>
                  <option value="Housekeeping">Housekeeping</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Role</label>
                <input type="text" value={newEmployee.role} onChange={(e) => setNewEmployee({ ...newEmployee, role: e.target.value })} placeholder="e.g., Chef" className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Status</label>
              <select value={newEmployee.status} onChange={(e) => setNewEmployee({ ...newEmployee, status: e.target.value })} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        </Modal>
      )}

      {/* Edit Employee Modal */}
      {isEditModalOpen && selectedEmployee && (
        <Modal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedEmployee(null);
          }}
          title={`Edit Employee - ${selectedEmployee.name}`}
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setIsEditModalOpen(false);
                  setSelectedEmployee(null);
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleEditEmployee} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                Save Changes
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">First Name</label>
                <input type="text" value={editEmployee.firstName} onChange={(e) => setEditEmployee({ ...editEmployee, firstName: e.target.value })} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Last Name</label>
                <input type="text" value={editEmployee.lastName} onChange={(e) => setEditEmployee({ ...editEmployee, lastName: e.target.value })} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Email</label>
              <input type="email" autoComplete="off" value={editEmployee.email} onChange={(e) => setEditEmployee({ ...editEmployee, email: e.target.value })} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Password</label>
              <input type="password" autoComplete="new-password" value={editEmployee.password} onChange={(e) => setEditEmployee({ ...editEmployee, password: e.target.value })} placeholder="Enter new password" className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Phone</label>
              <input type="tel" value={editEmployee.phone} onChange={(e) => setEditEmployee({ ...editEmployee, phone: e.target.value })} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Department</label>
                <select value={editEmployee.department} onChange={(e) => setEditEmployee({ ...editEmployee, department: e.target.value })} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                  <option value="Front Office">Front Office</option>
                  <option value="Kitchen">Kitchen</option>
                  <option value="Restaurant">Restaurant</option>
                  <option value="Operations">Operations</option>
                  <option value="Housekeeping">Housekeeping</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Role</label>
                <input type="text" value={editEmployee.role} onChange={(e) => setEditEmployee({ ...editEmployee, role: e.target.value })} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Status</label>
              <select value={editEmployee.status} onChange={(e) => setEditEmployee({ ...editEmployee, status: e.target.value })} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
