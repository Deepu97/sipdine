# Reservation Management System - User Guide

## Overview

The Reservation Management System is a comprehensive module for managing all aspects of hotel reservations, including booking creation, pricing management, waitlist handling, and stay extensions. The system features dynamic pricing, promotional codes, and multi-room booking capabilities.

## Module Access

Click **"Reservations"** in the sidebar to access the Reservation Dashboard, or **"Waitlist & Extensions"** for managing waitlists and stay extensions.

---

## 1. Reservation Dashboard

### Purpose
The main hub for viewing, managing, and creating new reservations.

### Key Features

#### Search & Filter
- **Search Bar**: Find reservations by guest name, email, or reservation ID
- **Status Filter**: Filter by confirmation status (Confirmed, Pending, Checked-in, Checked-out, Cancelled)

#### Reservation Cards Display
Each reservation shows:
- **Guest Name & ID**: Primary guest information
- **Check-in/Check-out Dates**: Stay dates
- **Room Numbers**: Assigned rooms (e.g., 301, 302)
- **Guest Count**: Total guests and number of rooms
- **Total Price**: Reservation cost
- **Payment Status**: Paid, Partial, or Pending

#### Status Indicators
- **Confirmed** (Green): Reservation is confirmed
- **Pending** (Yellow): Awaiting confirmation
- **Checked-in** (Blue): Guest has checked in
- **Checked-out** (Gray): Guest has departed
- **Cancelled** (Red): Cancelled reservation

#### Actions
- **View Details**: Click eye icon to view full reservation details in a modal
- **Edit**: Modify reservation details
- **Delete**: Remove reservation

### View Reservation Details
Click the eye icon on any reservation to view:
- Guest contact information
- Full stay details
- Pricing breakdown (room rates, taxes, fees)
- Total charged amount

---

## 2. Create New Reservation (Reservation Wizard)

The 4-step wizard guides you through creating a complete reservation with all options.

### Step 1: Dates & Guests
1. **Select Check-in Date**: Click the date field to choose arrival date
2. **Select Check-out Date**: Choose departure date
3. **Enter Number of Guests**: Total guests for the reservation
4. **Night Count**: System automatically calculates nights between dates
5. Click **Next** to proceed to room selection

### Step 2: Select Rooms
1. **Browse Available Rooms**: View all available room types:
   - **Standard Room**: $150/night, capacity 2
   - **Deluxe Room**: $250/night, capacity 3
   - **Suite**: $400/night, capacity 4
2. **Add Rooms**: Click "Add Room" button for each room needed
3. **Remove Rooms**: Use trash icon to remove selected rooms
4. **View Totals**: Selected rooms show calculated price (rate × nights)
5. Click **Next** to choose rate plan and apply promos

### Step 3: Rate Plans & Promo Codes
1. **Select Rate Plan**:
   - **Standard Rate**: Full price, 0% discount
   - **Corporate Rate**: 10% discount
   - **Group Rate**: 15% discount
   - **Weekend Special**: 5% discount
2. **Apply Promo Code**:
   - Valid codes: SUMMER20, LOYALTY15, EARLY10, WELCOME5
   - Enter code and click Apply
   - System validates and displays discount
   - Discounts stack with rate plan discounts
3. **Review Pricing**:
   - Subtotal: Room rates after discounts
   - Tax: 10% of subtotal
   - Grand Total: Final reservation amount
4. Click **Next** to add guest notes

### Step 4: Guest Notes & Confirmation
1. **Add Special Requests**: Enter any special requests:
   - Room preferences (high floor, quiet area)
   - Service requests (early check-in, late checkout)
   - Special occasions (anniversary, birthday)
   - Dietary restrictions or accessibility needs
2. **Review Summary**:
   - Number of rooms
   - Total nights
   - Number of guests
   - Grand total cost
3. Click **Confirm Reservation** to complete booking

---

## 3. Waitlist Management

### Purpose
Manage guest requests when preferred dates are not available.

### Access Waitlist
Click the **"Waitlist & Extensions"** in sidebar, then select the **Waitlist** tab.

### Add to Waitlist

1. Click **"Add to Waitlist"** button
2. Complete the form:
   - **Guest Name**: Full name of guest
   - **Email**: Contact email
   - **Phone**: Phone number
   - **Preferred Check-in**: Desired arrival date
   - **Preferred Check-out**: Desired departure date
   - **Room Type**: Standard, Deluxe, or Suite
   - **Guests**: Number of guests
   - **Priority**: High, Medium, or Low
   - **Special Requests**: Any notes or preferences
3. Click **"Add to Waitlist"**

### Manage Waitlist Entries

#### View Waitlist
The waitlist displays all entries with:
- Guest name and contact info
- Preferred dates and room requirements
- Priority level (color-coded)
- Status (Active, Confirmed, Cancelled)
- Special notes

#### Actions
- **Confirm Room Available** (checkmark): Mark room as available - triggers notification to guest
- **Remove from Waitlist** (X): Delete entry from waitlist

#### Priority Levels
- **High Priority** (Red): VIP guests, time-sensitive bookings
- **Medium Priority** (Yellow): Standard waitlist entries
- **Low Priority** (Green): Flexible guests

---

## 4. Stay Extensions

### Purpose
Manage guest requests to extend their stay beyond original checkout date.

### Access Extensions
Click the **"Waitlist & Extensions"** in sidebar, then select the **Extensions** tab.

### View Extension Requests

Each extension shows:
- **Guest Name & Reservation ID**: Original booking reference
- **Room Number**: Assigned room
- **Current Checkout**: Original checkout date
- **New Checkout**: Requested new checkout date
- **Additional Nights**: Number of extra nights
- **Amount**: Total cost for extension
- **Status**: Pending, Approved, or Rejected

### Approve/Reject Extensions

1. **Pending Status**: Extensions awaiting decision show action buttons
2. **Approve**: Click "Approve" to:
   - Confirm the extension
   - Update reservation
   - Authorize room hold
3. **Reject**: Click "Reject" to:
   - Decline extension request
   - Keep original checkout date
   - Guest notification is triggered

### Extension Pricing
- Extension cost calculated at same rate as original reservation
- Rate per night displayed for transparency
- Total amount for additional nights shown
- No taxes added to extensions

---

## 5. Dynamic Pricing

### How Pricing Works

#### Base Rate Calculation
1. Room type determines base nightly rate
2. Rate plan discount applied (0%, 5%, 10%, or 15%)
3. Promo code discount applied if valid
4. Result: Discounted rate per night

#### Total Calculation
```
Nightly Rate = Base Rate × (1 - Rate Plan Discount%) × (1 - Promo Discount%)
Subtotal = Nightly Rate × Number of Rooms × Number of Nights
Tax = Subtotal × 10%
Grand Total = Subtotal + Tax
```

#### Example
- 2 Deluxe rooms (normally $250/night each) for 3 nights
- Corporate rate applied: -10%
- SUMMER20 promo code: -20%
- Nightly rate: $250 × 0.9 × 0.8 = $180
- Subtotal: $180 × 2 × 3 = $1,080
- Tax: $108
- **Grand Total: $1,188**

---

## 6. Promo Codes

### Available Codes
| Code | Discount | Description |
|------|----------|-------------|
| SUMMER20 | 20% | Summer promotion |
| LOYALTY15 | 15% | Loyalty program members |
| EARLY10 | 10% | Early booking discount |
| WELCOME5 | 5% | Welcome offer for new guests |

### How to Apply
1. Enter promo code in uppercase in the promo code field
2. Click **Apply** button
3. System validates code and confirms discount
4. Discount immediately reflected in pricing
5. Green confirmation message displays

### Stacking
- Promo discounts stack with rate plan discounts
- Applied to final calculated price
- Cannot be combined with other promotional offers manually

---

## 7. Payment Status

### Payment Types
- **Paid**: Full payment received
- **Partial**: Deposit received, balance pending
- **Pending**: No payment received yet

### Payment Tracking
- Reservation cards display payment status
- Color-coded indicators:
  - Green: Paid
  - Yellow: Partial
  - Red: Pending
- Detailed breakdown in reservation details

---

## 8. Best Practices

### Creating Reservations
1. Always verify date availability before confirming
2. Use appropriate rate plans for guest type
3. Apply applicable promo codes for maximum discounts
4. Add detailed notes for special requests
5. Confirm multi-room bookings have correct guest capacity

### Waitlist Management
1. Prioritize high-priority entries
2. Contact guests promptly when rooms become available
3. Record special requests and preferences
4. Set reminders for time-sensitive requests
5. Update status as soon as decisions are made

### Stay Extensions
1. Verify room availability before approving
2. Ensure extended nights have no conflicts
3. Review pricing to ensure accuracy
4. Communicate extension details to guest
5. Update room availability after approval

### Guest Communication
1. Send confirmation immediately after booking
2. Include all relevant reservation details
3. Provide promo code confirmation in booking
4. Notify when extensions are approved/rejected
5. Send pre-arrival reminders

---

## 9. Troubleshooting

### Can't Find Reservation
- Check spelling of guest name
- Try searching by email or phone
- Expand date range in manual search
- Verify reservation hasn't been cancelled

### Promo Code Not Applying
- Ensure code is entered in uppercase
- Verify code is valid (check approved list)
- Check code has not expired
- Try clicking Apply again

### Room Already Booked
- Check other reservations on that date
- Review held rooms in waitlist
- Consider suggesting alternative dates
- Add to waitlist if dates are firm

### Extension Issues
- Verify new checkout date is after original
- Ensure room is available for additional nights
- Check system doesn't have pending modifications
- Contact support if issues persist

---

## 10. Quick Reference

### Keyboard Shortcuts
- **Tab**: Navigate between fields
- **Enter**: Submit forms
- **Esc**: Close modals

### Navigation
- **Sidebar**: Main menu navigation
- **Breadcrumbs**: Track current location
- **Back Button**: Return to previous view

### Common Tasks
1. **New Reservation**: Click "New Reservation" button
2. **Search Guest**: Use search bar on dashboard
3. **Modify Booking**: Click edit icon on reservation card
4. **Add to Waitlist**: Navigate to Waitlist tab, click "Add to Waitlist"
5. **Approve Extension**: Go to Extensions tab, click "Approve" button

---

## Support

For technical issues or questions:
- Contact system administrator
- Check system logs for error details
- Document steps that caused issue
- Reference this guide for troubleshooting

---

**Last Updated**: February 15, 2026
**Version**: 1.0
