'use client';

import { useState, useEffect } from 'react';
import apiClient from '../../src/api/apiClient';
import { Plus, Search, Shield, Lock } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';

export function UsersView() {
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isPermissionsOpen, setIsPermissionsOpen] = useState(false);
  const [isResetOpen, setIsResetOpen] = useState(false);
  // const [selectedUser, setSelectedUser] = useState<(typeof users)[0] | null>(null);

  // const users = [
  //   { id: 1, username: 'admin_user', email: 'admin@sipdine.com', role: 'Administrator', status: 'Active', lastLogin: '2024-02-04 10:30 AM' },
  //   { id: 2, username: 'john_smith', email: 'john@sipdine.com', role: 'Manager', status: 'Active', lastLogin: '2024-02-04 09:15 AM' },
  //   { id: 3, username: 'sarah_chef', email: 'sarah@sipdine.com', role: 'Kitchen Staff', status: 'Active', lastLogin: '2024-02-03 06:00 PM' },
  //   { id: 4, username: 'mike_server', email: 'mike@sipdine.com', role: 'Restaurant Staff', status: 'Inactive', lastLogin: '2024-02-01 08:45 PM' },
  //   { id: 5, username: 'lisa_inventory', email: 'lisa@sipdine.com', role: 'Inventory Staff', status: 'Active', lastLogin: '2024-02-04 02:30 PM' },
  //   { id: 6, username: 'robert_housekeeping', email: 'robert@sipdine.com', role: 'Housekeeping Staff', status: 'Active', lastLogin: '2024-02-04 12:00 PM' },
  // ];



  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const result = await apiClient.get('/users', {
          strategy: 'cache-first',
          checkLocal: async (db: any) => {
            const res = await db.execute("SELECT * FROM local_users");
            return res.result || [];
          },
          onServerData: async () => { },
        });
        if (result.data && result.data.length > 0) {
          setUsers(result.data.map((u: any) => ({
            id: u.id,
            username: u.username || '',
            email: u.email || '',
            role: u.role || '',
            status: u.status || 'Active',
            lastLogin: u.last_login || '',
          })));
        }
      } catch (e) {
        console.log('[SipNDine] No user data');
      }
    };
    fetchUsers();
  }, [isAddUserOpen]);

  const [selectedUser, setSelectedUser] = useState<(typeof users)[0] | null>(null);


  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Administrator':
        return 'bg-red-500/20 text-red-400';
      case 'Manager':
        return 'bg-purple-500/20 text-purple-400';
      case 'Kitchen Staff':
        return 'bg-orange-500/20 text-orange-400';
      case 'Restaurant Staff':
        return 'bg-blue-500/20 text-blue-400';
      case 'Inventory Staff':
        return 'bg-cyan-500/20 text-cyan-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active':
        return 'bg-emerald-500/20 text-emerald-400';
      case 'Inactive':
        return 'bg-red-500/20 text-red-400';
      case 'Suspended':
        return 'bg-amber-500/20 text-amber-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  const stats = [
    { label: 'Total Users', value: `${users.length}`, color: 'text-primary' },
    { label: 'Active Users', value: `${users.filter(u => u.status === 'Active').length}`, color: 'text-emerald-400' },
    { label: 'Admin Users', value: `${users.filter(u => u.role === 'Administrator').length}`, color: 'text-red-400' },
    { label: 'Inactive Users', value: `${users.filter(u => u.status === 'Inactive').length}`, color: 'text-amber-400' },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-foreground">User Management</h2>
          <p className="text-muted-foreground">Manage user accounts, roles, and permissions</p>
        </div>
        <Button
          onClick={() => setIsAddUserOpen(true)}
          className="bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add User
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
            placeholder="Search username or email..."
            className="w-full pl-10 pr-4 py-2 bg-card border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <select className="px-4 py-2 bg-card border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
          <option>All Roles</option>
          <option>Administrator</option>
          <option>Manager</option>
          <option>Kitchen Staff</option>
          <option>Restaurant Staff</option>
          <option>Inventory Staff</option>
        </select>
      </div>

      {/* Users Table */}
      <Card className="p-6 bg-card border-border">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Username</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Email</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Role</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Status</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Last Login</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-border hover:bg-border/50">
                  <td className="py-3 px-4 text-sm font-medium text-foreground flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xs font-bold">
                      {user.username.substring(0, 2).toUpperCase()}
                    </div>
                    {user.username}
                  </td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">{user.email}</td>
                  <td className="py-3 px-4">
                    <span className={`text-xs font-semibold px-2 py-1 rounded ${getRoleColor(user.role)}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-xs font-semibold px-2 py-1 rounded ${getStatusColor(user.status)}`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">{user.lastLogin}</td>
                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setSelectedUser(user);
                          setIsPermissionsOpen(true);
                        }}
                        className="text-primary text-sm font-medium hover:underline flex items-center gap-1"
                      >
                        <Shield size={14} />
                        Permissions
                      </button>
                      <button
                        onClick={() => {
                          setSelectedUser(user);
                          setIsResetOpen(true);
                        }}
                        className="text-amber-400 text-sm font-medium hover:underline flex items-center gap-1"
                      >
                        <Lock size={14} />
                        Reset
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add User Modal */}
      {isAddUserOpen && (
        <Modal
          isOpen={isAddUserOpen}
          onClose={() => setIsAddUserOpen(false)}
          title="Add New User"
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setIsAddUserOpen(false)}
              >
                Cancel
              </Button>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                Create User
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Username</label>
              <input type="text" placeholder="e.g., john_smith" className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Email</label>
              <input type="email" placeholder="john@sipdine.com" className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Password</label>
              <input type="password" placeholder="••••••••" className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Role</label>
              <select className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                <option>Administrator</option>
                <option>Manager</option>
                <option>Kitchen Staff</option>
                <option>Restaurant Staff</option>
                <option>Inventory Staff</option>
                <option>Housekeeping Staff</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Status</label>
              <select className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                <option>Active</option>
                <option>Inactive</option>
                <option>Suspended</option>
              </select>
            </div>
          </div>
        </Modal>
      )}

      {/* Permissions Modal */}
      {isPermissionsOpen && selectedUser && (
        <Modal
          isOpen={isPermissionsOpen}
          onClose={() => {
            setIsPermissionsOpen(false);
            setSelectedUser(null);
          }}
          title={`Permissions - ${selectedUser.username}`}
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setIsPermissionsOpen(false);
                  setSelectedUser(null);
                }}
              >
                Cancel
              </Button>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                Save Permissions
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Select permissions for this user</p>
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {['View Dashboard', 'Manage Reservations', 'Process Payments', 'View Reports', 'Manage Users', 'Edit Settings', 'Manage Inventory', 'Staff Management'].map((perm) => (
                <label key={perm} className="flex items-center gap-3 p-2 hover:bg-border/30 rounded cursor-pointer">
                  <input type="checkbox" className="w-4 h-4" defaultChecked={Math.random() > 0.5} />
                  <span className="text-sm text-foreground">{perm}</span>
                </label>
              ))}
            </div>
          </div>
        </Modal>
      )}

      {/* Reset Password Modal */}
      {isResetOpen && selectedUser && (
        <Modal
          isOpen={isResetOpen}
          onClose={() => {
            setIsResetOpen(false);
            setSelectedUser(null);
          }}
          title={`Reset Password - ${selectedUser.username}`}
          footer={
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setIsResetOpen(false);
                  setSelectedUser(null);
                }}
              >
                Cancel
              </Button>
              <Button className="bg-amber-500 hover:bg-amber-600 text-white">
                Send Reset Link
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg">
              <p className="text-sm text-amber-400">A password reset link will be sent to {selectedUser.email}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">New Password (Optional)</label>
              <input type="password" placeholder="••••••••" className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Confirm Password</label>
              <input type="password" placeholder="••••••••" className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
