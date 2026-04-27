'use client';

import { DashboardView } from '@/components/modules/dashboard-view';
import { FrontOfficeView } from '@/components/modules/front-office-view';
import { AdvancedFrontdesk } from '@/components/modules/advanced-frontdesk';
import { RoomMatrixView } from '@/components/modules/room-matrix-view';
import { CheckInCheckoutDashboard } from '@/components/modules/checkin-checkout-dashboard';
import { GuestCRMView } from '@/components/modules/guest-crm-view';
import { ReservationDashboard } from '@/components/modules/reservation-dashboard';
import { ReservationWaitlistExtension } from '@/components/modules/reservation-waitlist-extension';
import { RestaurantView } from '@/components/modules/restaurant-view';
import { BillingView } from '@/components/modules/billing-view';
import { InventoryView } from '@/components/modules/inventory-view';
import { EmployeesView } from '@/components/modules/employees-view';
import { UsersView } from '@/components/modules/users-view';
import { ReportsView } from '@/components/modules/reports-view';
import { SettingsView } from '@/components/modules/settings-view';
import { MeetingRoomView } from '@/components/modules/meeting-room-view';
import { BanquetHallView } from '@/components/modules/banquet-hall-view';
import { KitchenDisplayView } from '@/components/modules/kitchen-display-view';

interface DashboardContentProps {
  activeModule: string;
}

export function DashboardContent({ activeModule }: DashboardContentProps) {
  return (
    <main className="flex-1 overflow-y-auto bg-background">
      {activeModule === 'dashboard' && <DashboardView />}
      {activeModule === 'frontoffice' && <FrontOfficeView />}
      {activeModule === 'advancedfrontdesk' && <AdvancedFrontdesk />}
      {activeModule === 'roommatrix' && <RoomMatrixView />}
      {activeModule === 'checkin' && <CheckInCheckoutDashboard />}
      {activeModule === 'guestcrm' && <GuestCRMView />}
      {activeModule === 'reservations' && <ReservationDashboard />}
      {activeModule === 'waitlist' && <ReservationWaitlistExtension />}
      {activeModule === 'restaurant' && <RestaurantView />}
      {activeModule === 'billing' && <BillingView />}
      {activeModule === 'inventory' && <InventoryView />}
      {activeModule === 'employees' && <EmployeesView />}
      {activeModule === 'users' && <UsersView />}
      {activeModule === 'reports' && <ReportsView />}
      {activeModule === 'settings' && <SettingsView />}
      {activeModule === 'meetingrooms' && <MeetingRoomView />}
      {activeModule === 'banquethalls' && <BanquetHallView />}
      {activeModule === 'kitchendisplay' && <KitchenDisplayView />}
    </main>
  );
}
