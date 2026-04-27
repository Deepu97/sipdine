# COMPLETE HOTEL MANAGEMENT SYSTEM - ACCESS GUIDE

## MODULE ACCESS INSTRUCTIONS

---

### EMPLOYEE MANAGEMENT
**Location:** Left Sidebar → "Employees"

#### Features Available:
1. **Add Employee**
   - Click blue "Add Employee" button (top right)
   - Fill in: First Name, Last Name, Email, Phone, Department, Role, Status
   - Click "Add Employee" to create
   
2. **Edit Employee**
   - Scroll to employee card
   - Click "Edit" button (bottom right of card)
   - Modify details in modal
   - Click "Save Changes"
   
3. **Change Employee Status**
   - Edit Employee modal includes Status dropdown
   - Options: Active, On Leave, Inactive
   - Save changes
   
4. **View Employee Profile**
   - Click "View Profile" button on employee card
   - Shows full contact information, attendance, and performance

---

### USER MANAGEMENT
**Location:** Left Sidebar → "User Management"

#### Features Available:
1. **Add User**
   - Click blue "Add User" button (top right)
   - Enter: Username, Email, Password, Role, Status
   - Available Roles:
     - Administrator
     - Manager
     - Kitchen Staff
     - Restaurant Staff
     - Inventory Staff
     - Housekeeping Staff
   - Click "Create User"

2. **Manage Permissions**
   - Find user in table
   - Click "Permissions" button
   - Select/deselect permissions (View Dashboard, Manage Reservations, Process Payments, etc.)
   - Click "Save Permissions"

3. **Reset Password**
   - Find user in table
   - Click "Reset" button
   - Option to send reset link to email or set new password directly
   - Click "Send Reset Link" or save new password

---

### INVENTORY MANAGEMENT
**Location:** Left Sidebar → "Inventory"

#### Features Available:
1. **Stock Take**
   - Click "Stock Take" button (top left, gray)
   - Select items to count
   - Enter stock take date
   - Add notes
   - Click "Complete Stock Take"

2. **Add Item**
   - Click "Add Item" button (top right, blue)
   - Enter: Item Name, SKU, Quantity, Unit, Minimum Stock Level, Supplier
   - Click "Add Item"

3. **Edit Item**
   - Click "Edit" button in the items table
   - Modify any field (name, quantity, supplier, status)
   - Click "Save Changes"

4. **Order Item**
   - Click "Order" button (when item status is not "In Stock")
   - Opens order modal for procurement

---

### BILLING & PAYMENTS
**Location:** Left Sidebar → "Billing & Payments"

#### Features Available:
1. **Generate Bill**
   - Click blue "Generate Bill" button (top right)
   - Select: Guest Name, Room Number, Bill Date, Due Date
   - Choose Bill Type (Room Charges, Restaurant Bill, Combined)
   - Add line items (Room Charges, Food & Beverage, Services)
   - Click "Generate Bill"

2. **View Bill**
   - Find bill in table
   - Click "View" button
   - See complete bill details with itemization
   - Option to "Download PDF"

3. **Advanced Filtering**
   - Search by Bill Number or Guest Name (search box)
   - Filter by Status (Paid, Pending, Overdue)
   - Filter by Date Range (Start Date and End Date fields)
   - Results update in real-time

---

### RESTAURANT & POS
**Location:** Left Sidebar → "Restaurant & POS"

#### Features Available:
1. **Place Order**
   - See available tables
   - Click table → Click "Add Order" button
   - Select items and quantities
   - Click "Add to Order"

2. **Process Payment**
   - Click order → Click "Payment" button
   - Toggle "Apply Discount" if needed
   - Select Payment Method:
     - Cash Payment
     - Card Payment
     - Digital Payment (Mobile Wallet)
     - Gift Card
     - Bill to Room Credit (for room orders)
     - Bill to Party Credit
     - Other Method
   - For Gift Card: Enter gift card number
   - Click "Confirm Payment"

3. **Payment with Discounts**
   - In Payment modal, click "Apply Discount" toggle
   - Choose: Percentage (%) or Fixed Amount ($)
   - Enter discount value and reason
   - Add authorization details (Membership ID, Employee Name, Phone)
   - See final amount calculated
   - Confirm payment

---

### FRONT OFFICE
**Location:** Left Sidebar → "Front Office"

#### Features Available:
1. **New Reservation (3-Step Wizard)**
   - Click blue "New Reservation" button
   - **Step 1:** Check-in/Checkout dates, guest count (adults/children), reservation source
   - **Step 2:** Guest details (name, contact, ID type, ID copy upload, photo upload)
   - **Step 3:** Room rate customization, meal preferences (breakfast, dinner, newspaper)
   - Click "Create Reservation"

2. **Edit Reservation**
   - Click "Edit Reservation" button (quick action bar)
   - Modify guest details, dates, room preferences
   - Click "Save Changes"

3. **Room Status Manager**
   - Click "Room Status Manager" button (quick action bar)
   - See all rooms with current status
   - Update status: Vacant, Dirty, Cleaning, Inspection Pending, Maintenance Required, Ready
   - Assign actions to rooms

4. **Shift Room**
   - On occupied room cards, right-click or use action menu
   - Click "Shift Room" option
   - Select new room from available rooms
   - Enter shift reason (AC Fault, Room Upgrade, Guest Request, etc.)
   - Add notes
   - Click "Confirm Shift"

5. **Post-Checkout Inspection**
   - Click "Inspection & Lost/Found" button (quick action bar)
   - Complete digital inspection checklist
   - Track lost/found items (category, description, storage location)
   - Report damages with images
   - Approve high-value item recoveries

6. **Live POS Orders**
   - Click "Live POS Orders" button (quick action bar)
   - See real-time order status for all room and table orders
   - Update order progress
   - Process payments directly

---

### ADVANCED FRONTDESK
**Location:** Left Sidebar → "Advanced Frontdesk"

#### Sub-Sections:

**1. Reservation Management**
   - Create / Edit / Cancel bookings
   - Manage upcoming reservation edits
   - Extend / shorten stays
   - Handle waitlist
   - Multi-room reservations
   - Rate plans & packages
   - Seasonal pricing
   - Dynamic pricing rules
   - Promo codes & corporate rates
   - Add notes and special requests

**2. Availability & Inventory**
   - View room matrix (daily/weekly/monthly)
   - Live availability sync
   - Manage overbooking controls
   - Block rooms
   - Mark out-of-order / maintenance

**3. Check-in / Check-out**
   - Express check-in (30 seconds)
   - Digital registration card
   - ID capture
   - Express checkout
   - Late checkout handling
   - Auto invoice generation

**4. Guest Profiles (CRM)**
   - View guest history
   - Set stay preferences
   - Check loyalty status
   - VIP tagging
   - Blacklist/watchlist
   - View analytics

---

### REPORTS & ANALYTICS
**Location:** Left Sidebar → "Reports & Analytics"

#### Features Available:

1. **Room Operations Reports**
   - Click blue "Room Operations" expandable section
   - Select from 14 available reports:
     - **Check-in List** - Today's expected arrivals
     - **Checkout List** - Today's departures and final amounts
     - **Reservation List** - All active bookings with rates
     - **No Show List** - Guests who didn't arrive
     - **Temp Room List** - One-night and short stays
     - **Cancelled Reservation List** - Cancelled bookings
     - **Pending Folios** - Unpaid bills with aging
     - **Booking Deposit Tracker** - Advance payments received
     - **Payment Tracker** - Payment status and history
     - **Guest In-House List** - Currently occupied rooms
     - **Guest Look-up** - Search guest history
     - **House Stats** - Occupancy %, ADR, RevPAR
     - **Tariff Chart** - Room rates by type/season
     - **Accounts** - Corporate accounts & group bookings

2. **View Sample Report Data**
   - Click any report title
   - Modal opens with sample data for that report type
   - View data in table format
   - Download as PDF
   - Each report includes generated timestamp

3. **Standard Reports**
   - Daily Revenue Report
   - Occupancy Report
   - Sales Analysis
   - Inventory Movement
   - Staff Performance
   - Guest Segmentation

---

### THEME SWITCHING
**Location:** Top Navigation Bar (right side)

- Click **Sun/Moon Icon** to toggle between:
  - **Light Theme** - White backgrounds, dark text (daytime)
  - **Dark Theme** - Dark slate backgrounds, light text (nighttime)
- Preference is saved automatically
- System will remember your choice on next visit

---

## QUICK REFERENCE TABLE

| Feature | Location | Button/Link | Action |
|---------|----------|-------------|--------|
| Add Employee | Employees | Blue "Add Employee" | Create new staff member |
| Edit Employee | Employees | "Edit" on card | Modify employee details |
| Add User | User Management | Blue "Add User" | Create new system user |
| Permissions | User Management | "Permissions" in table | Set user access levels |
| Reset Password | User Management | "Reset" in table | Send password reset link |
| Stock Take | Inventory | "Stock Take" button | Count inventory |
| Add Item | Inventory | Blue "Add Item" | Add to inventory |
| Generate Bill | Billing | Blue "Generate Bill" | Create new bill |
| View Bill | Billing | "View" in table | See bill details |
| New Reservation | Front Office | Blue "New Reservation" | Create 3-step booking |
| Edit Reservation | Front Office | "Edit Reservation" | Modify booking |
| Shift Room | Front Office | Right-click room + "Shift Room" | Move guest to different room |
| Inspection | Front Office | "Inspection & Lost/Found" | Post-checkout checklist |
| Room Operations | Reports | "Room Operations" expand | View 14 operational reports |
| Theme Toggle | Top Nav | Sun/Moon icon | Switch light/dark mode |

---

## TROUBLESHOOTING

- **Modal not opening?** Make sure to click the exact button. The button text is the key trigger.
- **Can't find a feature?** Use the left sidebar to navigate to the correct module first.
- **Data not saving?** Click the confirmation button in the modal footer (usually in blue).
- **Need sample data?** All reports show sample data when you click them in the modal.

---

**Last Updated:** February 2024
**System:** SipDine Hotel Management System v1.0
