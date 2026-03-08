# 📧 Invitation & RSVP Tracking Guide

## Complete Flow Overview

### 1. **Send Invitations** (Event Organizer)

**Location:** Main Events Page → Click "📧 Invite" button on any event

**Steps:**
1. Go to `http://localhost:3001`
2. Find your event in the Events section
3. Click the **"📧 Invite"** button (green button)
4. Enter guest email addresses (comma-separated):
   ```
   guest1@example.com, guest2@example.com, guest3@example.com
   ```
5. Click **"Send Invitations"**
6. Invitations are saved to backend (MongoDB)
7. Copy the invitation link to share manually if needed

**What happens:**
- ✅ Invitations stored in database
- ✅ Each guest gets a unique invitation link
- ✅ Link format: `http://localhost:3001/invite.html?eventId=XXX`

---

### 2. **Guest Receives Invitation** (Invitation Page)

**Link:** `http://localhost:3001/invite.html?eventId=YOUR_EVENT_ID`

**What guests see:**
- 🎉 Beautiful invitation card
- Event details (Name, Date, Location, Description)
- RSVP form with:
  - Name field (required)
  - Email field (optional)
  - RSVP options: **Yes** ✅ | **Maybe** 🤔 | **No** ❌
- Submit button

**Guest actions:**
1. Guest opens invitation link
2. Sees event details
3. Enters their name
4. Selects RSVP status (Yes/Maybe/No)
5. Clicks "Submit RSVP"
6. ✅ Response saved to backend immediately

---

### 3. **View RSVP Tracking** (Event Organizer)

**Two ways to view RSVPs:**

#### **Option A: Quick View (Event Card)**
- Click **"👥 RSVPs"** button (blue button) on any event card
- See instant statistics and full RSVP list

#### **Option B: Event Modal**
- Click on the event card itself (not the buttons)
- Scroll to "RSVP Tracking" section
- View counts and list of all RSVPs

**RSVP Tracking shows:**
- 📊 **Statistics Dashboard:**
  - Yes count (green)
  - Maybe count (yellow)
  - No count (red)
  - Total count (blue)

- 📝 **Complete RSVP List:**
  - Guest name
  - Email (if provided)
  - RSVP status (Yes/Maybe/No)
  - Timestamp (when they responded)
  - Color-coded status badges

- 📥 **Export Feature:**
  - Download RSVPs as CSV file
  - Includes: Name, Email, Status, Date

---

## 🎯 Quick Test Steps

### Test the Complete Flow:

1. **Start Server:**
   ```bash
   node server.js
   ```

2. **Open Website:**
   ```
   http://localhost:3001
   ```

3. **Create/Select an Event:**
   - Use existing event or create new one

4. **Send Invitation:**
   - Click "📧 Invite" button
   - Enter: `test@example.com`
   - Click "Send Invitations"
   - Copy the invitation link shown

5. **Test as Guest:**
   - Open invitation link in new tab/browser
   - Fill in name: "Test Guest"
   - Select RSVP: "Yes"
   - Click "Submit RSVP"
   - See success message

6. **View RSVP Tracking:**
   - Go back to main page
   - Click "👥 RSVPs" button on the event
   - See your test RSVP in the list!

---

## 📍 Where Everything is Located

### **Main Events Page** (`index.html`)
- **Invite Button:** Green "📧 Invite" button on each event card
- **RSVP Tracking Button:** Blue "👥 RSVPs" button on each event card
- **Event Modal:** Click event card to see RSVP section

### **Invitation Page** (`invite.html`)
- **URL:** `http://localhost:3001/invite.html?eventId=XXX`
- **Purpose:** Guests RSVP here
- **Features:** Beautiful UI, RSVP form, event details

### **Backend Storage**
- **Invitations:** Stored in `invitations` collection (MongoDB)
- **RSVPs:** Stored in event's `rsvps` array (MongoDB)
- **All data persists** and survives server restarts

---

## 🔗 Direct Links

### For Testing:
1. **Main Page:** `http://localhost:3001`
2. **Invitation Page:** `http://localhost:3001/invite.html?eventId=YOUR_EVENT_ID`
   - Replace `YOUR_EVENT_ID` with actual event ID from your events

### To Get Event ID:
- Open browser console (F12)
- Go to Events section
- Click on an event card
- Check console for event ID
- Or check MongoDB database

---

## ✅ Features Summary

✅ **Send invitations** to multiple guests via email  
✅ **Beautiful invitation page** for guests  
✅ **RSVP options:** Yes, Maybe, No  
✅ **Real-time tracking** of all RSVPs  
✅ **Statistics dashboard** with counts  
✅ **Complete RSVP list** with details  
✅ **Export to CSV** functionality  
✅ **Backend storage** in MongoDB  
✅ **Persistent data** across server restarts  

---

## 🎉 Everything is Ready!

Your invitation and RSVP tracking system is fully functional. Test it now by following the steps above!

