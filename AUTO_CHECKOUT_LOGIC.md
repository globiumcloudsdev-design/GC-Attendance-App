# 🚀 Auto Checkout Logic Documentation

## 📋 Overview
Yeh system automatic checkout karta hai jab user apni shift ke baad office location se bahar nikal jaye.

## ✅ Auto Checkout Trigger Conditions

Auto checkout **SIRF TAB** chalegi jab **SAAARE** conditions true hon:

### 1️⃣ **Shift End Time Check** ⏰
- User ki shift ka end time ho gaya ho
- Example: Agar shift 6:00 PM pe khatam hoti hai aur current time 6:05 PM hai, to TRUE

### 2️⃣ **Location Check** 📍
- User office location ki radius se **BAHAR** ho
- Distance office location se zyada ho configured radius se
- Example: Office radius 100m hai aur user 150m door hai, to TRUE

### 3️⃣ **Check In Status** ✓
- User ne aaj check in kiya ho
- Morning mein attendance mark hui ho

### 4️⃣ **Manual Checkout Status** ❌
- User ne khud se checkout **NA** kiya ho
- Agar manual checkout kar diya to auto checkout nahi chalegi

## 🚫 Kab Auto Checkout NAHI Chalegi?

### Scenario 1: Shift Time Abhi Khatam Nahi Hua
```
Shift End: 6:00 PM
Current Time: 5:30 PM
Location: Office se 200m bahar
Check In: Yes
Manual Checkout: No

Result: ❌ Auto checkout NAHI chalegi
Reason: Shift ka time abhi khatam nahi hua
```

### Scenario 2: User Abhi Office Radius Mein Hai
```
Shift End: 6:00 PM
Current Time: 6:30 PM
Location: Office se 50m door (radius 100m)
Check In: Yes
Manual Checkout: No

Result: ❌ Auto checkout NAHI chalegi
Reason: User abhi office location mein hi hai
```

### Scenario 3: User Ne Manual Checkout Kar Diya
```
Shift End: 6:00 PM
Current Time: 6:30 PM
Location: Office se 200m bahar
Check In: Yes
Manual Checkout: Yes (5:45 PM pe kar liya)

Result: ❌ Auto checkout NAHI chalegi
Reason: Manual checkout already ho chuki hai
```

### Scenario 4: User Ne Check In Nahi Kiya
```
Shift End: 6:00 PM
Current Time: 6:30 PM
Location: Office se 200m bahar
Check In: No
Manual Checkout: No

Result: ❌ Auto checkout NAHI chalegi
Reason: Check in hi nahi hui to checkout kya
```

## ✅ Kab Auto Checkout Chalegi?

### Success Scenario:
```
Shift End: 6:00 PM
Current Time: 6:15 PM
Location: Office se 150m bahar (radius 100m)
Check In: Yes (9:00 AM)
Manual Checkout: No

Result: ✅ AUTO CHECKOUT SUCCESSFUL
Reason: Saaari conditions meet ho gayi
```

## 🔧 Technical Implementation

### Files Involved:

1. **backgroundLocation.js**
   - Background location tracking
   - Har 2 minute ya 30 meter movement pe check
   - Notifications bhejta hai

2. **attendanceService.js**
   - Main logic handler
   - Shift time check
   - Location validation
   - Auto checkout API call

### Key Functions:

#### `isShiftEnded()`
```javascript
// User ka shift end time check karta hai
// Returns: true/false
```

#### `checkLocationWithinOffice()`
```javascript
// User office radius mein hai ya nahi
// Returns: { isWithinRadius, distance, shouldCheckout }
```

#### `getTodaysAttendanceForBackground()`
```javascript
// Aaj ki attendance status check karta hai
// Returns: { hasCheckedIn, hasCheckedOut, attendanceId }
```

#### `handleBackgroundLocationUpdate()`
```javascript
// Main handler - sab conditions check karke decision leta hai
// Auto checkout trigger karta hai agar sab conditions true hon
```

## 📱 Notifications

User ko alag-alag notifications milti hain:

### 1. Auto Checkout Successful ✅
```
Title: "✅ Auto Checkout Successful"
Body: "Your shift ended and you left the office. Distance: 150m. Auto checkout completed!"
```

### 2. Auto Checkout Failed ❌
```
Title: "❌ Auto Checkout Failed"
Body: "Could not complete auto checkout. Please check out manually."
```

### 3. Outside Office (Before Shift End) 📍
```
Title: "📍 Outside Office Location"
Body: "You are 150m from office. Auto checkout will trigger after shift ends."
```

### 4. Shift Ended But Conditions Not Met ⚠️
```
Title: "⚠️ Please Check Out"
Body: "Your shift has ended and you're outside office (150m away). Please check out manually."
```

## 🔋 Battery Optimization

Background location tracking settings:
- **Time Interval**: 2 minutes (120000ms)
- **Distance Interval**: 30 meters
- **Accuracy**: Balanced (battery friendly)

## 🧪 Testing

### Manual Test Function Available:
```javascript
import { manualLocationCheck } from './utils/backgroundLocation';

// Test karne ke liye
const result = await manualLocationCheck();
console.log(result);
```

## 📊 Logging

Har step pe detailed logs milte hain:
- 📍 Location updates
- ⏰ Shift time checks
- ✓/❌ Condition results
- 🚨 Auto checkout triggers
- ❌ Error logs

## 🎯 Summary

**Simple Words Mein:**
1. User shift ke baad office se nikle
2. System check kare ki sab conditions true hain
3. Auto checkout ho jaye
4. Notification mile
5. Agar kuch galat ho to manual checkout option rahe

**Yaad Rakhein:**
- Manual checkout hamesha priority hai
- Auto checkout sirf backup hai
- Shift time MUST end hona chahiye
- Office se BAHAR nikalna MUST hai
