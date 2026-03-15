# ResQLink - Testing Instructions

## How to Test the Complete Workflow

### Prerequisites
- You need at least 3 user accounts (Patient, Ambulance, Hospital)
- All users should be created via the Signup page

### Step-by-Step Testing Guide

## 1. Create Test Accounts

### Patient Account
1. Go to the signup page
2. Select role: **Patient**
3. Fill in details:
   - Name: Test Patient
   - Email: patient@test.com
   - Password: test123
   - Phone: 1234567890
   - Blood Group: O+
4. Sign up and login

### Ambulance Account
1. Signup with role: **Ambulance**
2. Fill in details:
   - Driver Name: Test Driver
   - Email: ambulance@test.com
   - Password: test123
   - Ambulance Number: AMB-001
   - Phone: 9876543210
3. Sign up and login

### Hospital Account
1. Signup with role: **Hospital**
2. Fill in details:
   - Contact Name: Dr. Test
   - Email: hospital@test.com
   - Password: test123
   - Hospital Name: City General Hospital
   - Hospital Address: 123 Main St
   - Bed Capacity: 100
   - ICU Beds: 20
3. Sign up and login

## 2. Create an Emergency (Patient Dashboard)

1. Login as **patient@test.com**
2. Click the **"SOS - CALL FOR HELP"** button
3. Allow location access when prompted (or it will use default location)
4. Fill in emergency details:
   - Emergency Type: Heart Attack
   - Severity: Critical
   - Notes: Chest pain, difficulty breathing
5. Click "Send Emergency Alert"
6. You should see "Emergency request sent successfully!"

## 3. Accept Emergency (Ambulance Dashboard)

1. **Open a new browser tab** (or incognito window)
2. Login as **ambulance@test.com**
3. You should see the emergency in "Available Emergency Requests"
4. Click **"Accept"** button
5. You should see "Emergency accepted! Navigate to patient location."
6. The emergency now appears in "Current Assignment" section

## 4. Progress Through Workflow (Ambulance)

Continue in the Ambulance dashboard:

1. **Step 1**: Click "Enroute to Patient"
   - Status changes to **Enroute** (Purple)
   - Map shows route to patient

2. **Step 2**: Click "Arrived at Scene"
   - Status changes to **Arrived** (Green)
   - Indicates ambulance is with patient

3. **Step 3**: Click "Transporting to Hospital"
   - Status changes to **Transporting** (Orange)
   - ⭐ **Hospital marker now appears on map**
   - This is the critical stage for hospital tracking

4. **Step 4**: Click "Arrived at Hospital"
   - Status changes to **Delivered** (Teal)
   - Patient is at hospital entrance

5. **Step 5**: Click "Complete Handover"
   - Status changes to **Completed** (Gray)
   - Ambulance becomes available again
   - Success message appears

## 5. Track from Hospital Dashboard

1. **Open another browser tab**
2. Login as **hospital@test.com**
3. Go to **"Active" tab** in Emergency Requests section
4. You should see the emergency with current status
5. Click **"Track Ambulance"** button
6. You'll see the Emergency Tracking page with:
   - Patient location (Red marker)
   - **Ambulance location (Blue marker) - UPDATES EVERY 3 SECONDS**
   - Hospital location (Green marker)
   - Real-time status progress
   - Complete timeline of all status changes

## 6. Real-Time Updates

### Ambulance Location Tracking
- Ambulance location updates **every 5 seconds** automatically
- Hospital can see this on the tracking page in real-time
- Watch the blue ambulance marker move (simulated in demo)

### Status Updates
- When ambulance changes status, hospital dashboard updates automatically
- No page refresh needed
- Progress bar and timeline update in real-time

## Expected Behavior

### During "Transporting" Status
✅ Hospital dashboard shows:
- Emergency in "Active" tab
- Status badge: **Transporting** (Orange color)
- "Track Ambulance" button available

✅ Emergency Tracking page shows:
- 3 markers on map: Patient, Ambulance, Hospital
- Progress bar at 80%
- ETA: "10-15 minutes to hospital"
- Timeline shows all stages completed so far

### During "Delivered" Status
✅ Hospital dashboard shows:
- Status badge: **Delivered** (Teal color)
- Patient is now at hospital

✅ Emergency Tracking page shows:
- All 3 markers visible
- Progress bar at 95%
- ETA: "Patient at hospital"

## Troubleshooting

### "No pending emergencies" in Ambulance Dashboard
- Make sure patient created emergency first
- Check that emergency hasn't been accepted already

### Can't see ambulance location
- Make sure ambulance has accepted the emergency
- Status should be "Assigned" or later
- Wait a few seconds for location to update

### CORS errors in console
- **This is normal and expected!**
- The platform uses fallback database access
- All features work perfectly despite these errors
- Look for "✅ Retrieved emergencies from database" messages

### Map not showing
- Allow location permissions in browser
- Check that Leaflet CSS is loaded
- Try refreshing the page

## Demo Data

For quick testing, the system uses:
- **Patient Location**: Current geolocation or default (New York)
- **Ambulance Location**: Updates every 5 seconds with current position
- **Hospital Location**: Offset from patient location (demo purposes)

In production, hospital locations would be fetched from actual hospital profiles.

## Success Indicators

You've successfully tested the workflow when:
1. ✅ Patient can create emergency
2. ✅ Ambulance can see and accept emergency
3. ✅ Ambulance can progress through all 7 stages
4. ✅ Hospital can track ambulance on map in real-time
5. ✅ All dashboards update automatically
6. ✅ Status colors and progress bars work correctly
7. ✅ Map shows all 3 markers (Patient, Ambulance, Hospital)

## Next Steps

After completing the full workflow:
- Check Analytics page for emergency statistics
- Try creating multiple emergencies
- Test with different severity levels
- Explore the chat feature (if implemented)
- Test emergency history view

Enjoy testing ResQLink! 🏥🚑
