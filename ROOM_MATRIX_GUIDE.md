# Room Matrix View - Complete Access Guide

## Overview
The Room Matrix View is a comprehensive room management interface that displays all hotel rooms and their reservation status in a visual calendar format, supporting daily, weekly, and monthly views.

---

## How to Access Room Matrix View

### From Left Sidebar
1. Click **"Room Matrix View"** in the left navigation menu
2. The interface loads with the current week view by default

---

## Main Components & Features

### 1. Top Control Bar

#### View Toggle (Daily | Weekly | Monthly)
- **Daily View**: Shows a single day with time slots
- **Weekly View**: Shows 7-day calendar (most common)
- **Monthly View**: Compact monthly overview

#### Date Navigation
- Click **< >** arrows to move between dates
- Display shows current selection (e.g., "Week of Mar 10")
- Keyboard shortcut: **T** for Today, **← →** arrows for date navigation

#### Filter Dropdowns
- **Room Type**: Filter by Standard, Deluxe, Suite
- **Floor**: Filter by specific floors (1, 2, 3, etc.)
- Additional filters available in dropdown

#### Quick Action Buttons
- **+ New Res**: Create new reservation directly from empty cell
- **Refresh**: Update data from server

---

### 2. Room List (Left Column)

**Fixed width: 250px | Scrollable vertically**

Each room row displays:
- **Room Number** (large, bold text)
- **Room Type** (Standard, Deluxe, Suite)
- **Floor** (e.g., Floor 1, 2, 3)
- **Status Indicator** (colored dot):
  - Green = Vacant & Clean
  - Red = Occupied
  - Yellow = Dirty (needs housekeeping)
  - Purple = Maintenance
  - Blue = Reserved

---

### 3. Timeline Grid (Right Panel)

The main reservation display area.

#### Weekly View (Recommended)
- **Header**: Day names (Mon, Tue, Wed, etc.) with dates
- **Rows**: One row per room
- **Cells**: Each cell represents a single day for that room

#### Reservation Blocks
Shows each active reservation as a colored horizontal block:
- **Guest Name** (bold text)
- **Length of Stay** (e.g., "3N" for 3 nights)

#### Reservation Colors
- **Blue**: Confirmed reservation
- **Green**: Checked-in guest
- **Gray**: Checked-out
- **Yellow**: Pending confirmation
- **Red**: Cancelled
- **Purple**: Maintenance block
- **Orange**: Housekeeping block
- **Gold Border**: VIP guest status

---

### 4. Footer Status Summary

Displays real-time statistics:
- **Occupancy**: Percentage of rooms occupied (e.g., 82%)
- **Available**: Number of vacant clean rooms (e.g., 45)
- **Dirty Rooms**: Number needing housekeeping (e.g., 12)

---

## User Interactions

### Viewing Reservations
1. Click on any **reservation block** (colored box)
2. Right-side **Reservation Drawer** opens showing:
   - Guest details (name, company)
   - Check-in / Check-out dates
   - Room number and type
   - Reservation status
   - VIP indicator (if applicable)

### Drawer Actions
Available buttons in the drawer:
- **Check-in Guest**: Process arrival
- **Move Room**: Transfer to different room
- **Extend Stay**: Add additional nights
- **Cancel Reservation**: Void the booking
- **Edit Reservation**: Modify details

### Click Empty Cell
- Click on an empty day cell in a room row
- Opens **New Reservation Modal**
- Pre-fills selected room and date

### Keyboard Shortcuts
- **N**: Open new reservation form
- **T**: Jump to today's date
- **← →**: Navigate between dates
- **ESC**: Close open drawer/modal

---

## View Modes Explained

### Daily View
- Best for: Same-day operations, check-in/check-out tracking
- Shows: Single day with detailed hourly breakdown
- Use case: End-of-day housekeeping status

### Weekly View (DEFAULT)
- Best for: Reservation management, week planning
- Shows: 7-day calendar with all rooms
- Use case: Most common view for front desk staff
- Supports: Drag-and-drop for re-booking

### Monthly View
- Best for: Planning, revenue analysis
- Shows: Compact month overview
- Use case: Management review, pattern identification
- Limited interaction for clarity

---

## Room Status Legend

| Status | Color | Meaning | Action Needed |
|--------|-------|---------|---------------|
| Vacant Clean | Green | Ready for guests | Ready to sell |
| Occupied | Red | Guest checked in | Monitor departure |
| Dirty | Yellow | Needs housekeeping | Schedule cleaning |
| Maintenance | Purple | Out of service | Schedule repair |
| Reserved | Blue | Booking confirmed | Prepare for arrival |

---

## Common Workflows

### Workflow 1: New Check-in
1. Navigate to **Room Matrix View**
2. Find guest's room in list
3. Click reservation block
4. Click **"Check-in Guest"** in drawer
5. Complete check-in process

### Workflow 2: Room Upgrade
1. Find guest's current reservation
2. Click on block
3. Click **"Move Room"** in drawer
4. Select new room from available list
5. Confirm transfer

### Workflow 3: Extend Stay
1. Click guest's reservation block
2. Click **"Extend Stay"** in drawer
3. Select new checkout date
4. Confirm extension

### Workflow 4: Quick New Reservation
1. Identify empty cell for desired date/room
2. Click the empty cell
3. Fill in guest details
4. Set check-in/out dates
5. Save reservation

---

## Performance & Features

### Handles Up To
- 1000 rooms
- 365+ days of reservations
- Real-time updates via WebSocket

### Technology
- Virtual scrolling for smooth performance
- React Window for efficient rendering
- Real-time synchronization with backend

### Mobile Responsiveness
- **Desktop**: Full matrix view
- **Tablet**: Scrollable grid with sticky headers
- **Mobile**: Simplified list view

---

## Related Features

See other sections of the system:
- **Advanced Frontdesk**: Reservation creation, editing, cancellations
- **Front Office**: Check-in/check-out management
- **Reports & Analytics**: Occupancy analytics
- **Inventory**: Room blocking for maintenance

---

## Tips & Best Practices

1. **Use Weekly View Daily**: Most efficient for daily operations
2. **Drag-to-Reschedule**: Can drag reservation blocks to different dates/rooms
3. **Color Coding**: Quickly identify room statuses at a glance
4. **Filter Smart**: Use filters to focus on specific room types or floors
5. **Monitor Footer**: Keep an eye on occupancy rate and dirty room count
6. **VIP Marking**: Gold-bordered reservations need special attention
7. **Refresh Often**: Click refresh button to get latest data if working with team

---

## Troubleshooting

**Reservations not showing?**
- Click refresh button
- Check filters aren't hiding the room
- Verify reservation dates overlap with current view

**Room status not updating?**
- Click refresh button
- Check internet connection for real-time updates
- Reload page if stuck

**Can't find a room?**
- Use filters to narrow down by floor or type
- Scroll room list vertically
- Search for room number in sidebar

---

## Access from Other Modules

The Room Matrix can be accessed from:
1. **Left Sidebar** → "Room Matrix View"
2. **Advanced Frontdesk** → "Availability & Inventory" section
3. **Front Office** → Quick access buttons
