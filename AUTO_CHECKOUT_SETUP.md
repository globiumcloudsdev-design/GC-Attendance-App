# 🚀 Auto Checkout Setup Guide

## 📱 Kaise Enable Karein Auto Checkout?

### Step 1: Background Location Permissions
App ko background location permission deni hogi:

```javascript
// Automatic request hoti hai jab startBackgroundLocation() call hota hai
// User ko "Always Allow" select karna hoga
```

### Step 2: Office Location Set Karein
Office location aur radius set karein AsyncStorage mein:

```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';

// Office location set karein
await AsyncStorage.setItem('officeLocation', JSON.stringify({
  latitude: 24.8607,  // Apna office latitude
  longitude: 67.0011  // Apna office longitude
}));

// Radius set karein (meters mein)
await AsyncStorage.setItem('checkRadius', JSON.stringify(100)); // 100 meters
```

### Step 3: Background Tracking Start Karein

```javascript
import { startBackgroundLocation, setupNotifications } from './utils/backgroundLocation';

// Notifications setup
await setupNotifications();

// Background tracking start
const success = await startBackgroundLocation();
if (success) {
  console.log('✅ Auto checkout enabled');
}
```

### Step 4: Check Status

```javascript
import { getBackgroundLocationStatus } from './utils/backgroundLocation';

const status = await getBackgroundLocationStatus();
console.log('Status:', status);
// {
//   isRunning: true,
//   permissions: { background: true, foreground: true },
//   taskName: 'background-location-task'
// }
```

## 🛑 Kaise Stop Karein?

```javascript
import { stopBackgroundLocation } from './utils/backgroundLocation';

await stopBackgroundLocation();
console.log('🛑 Auto checkout disabled');
```

## 🧪 Testing Kaise Karein?

### 1. Manual Location Check (Testing Ke Liye)
```javascript
import { manualLocationCheck } from './utils/backgroundLocation';

// Current location check karo
const result = await manualLocationCheck();
console.log('Test Result:', result);
```

### 2. Logs Check Karein
Metro bundler console mein ye logs dikhenge:

```
📍 Background location update: { latitude, longitude, timestamp }
⏰ Shift Time Check: { shiftEndTime, currentTime, hasShiftEnded }
📊 Background Check Summary: { locationCheck, attendanceStatus, shiftEnded }
```

### 3. Different Scenarios Test Karein

#### Test 1: Shift Time Se Pehle
```javascript
// Setup: Current time < Shift end time
// Expected: No auto checkout
// Notification: "Auto checkout will trigger after shift ends"
```

#### Test 2: Office Mein Rehte Hue
```javascript
// Setup: Inside office radius
// Expected: No auto checkout
// Notification: None (sab normal hai)
```

#### Test 3: Perfect Conditions
```javascript
// Setup:
// - Shift ended ✓
// - Outside office ✓
// - Checked in ✓
// - Not checked out ✓
// Expected: AUTO CHECKOUT!
// Notification: "✅ Auto Checkout Successful"
```

## 📱 User Experience Flow

### Morning (Check In Time)
1. User office aata hai
2. Check in karta hai
3. Background tracking automatically start ho jati hai

### During Work
1. User office mein kaam karta hai
2. Background tracking chup chap monitor karti hai
3. Koi notification nahi (sab normal)

### Shift End Time Ke Baad
1. User office mein hai → Kuch nahi hota
2. User office se nikalta hai → Auto checkout trigger!
3. Notification milti hai: "✅ Auto Checkout Successful"

### Manual Checkout
1. User khud checkout karta hai → Auto checkout disable ho jati hai
2. Background tracking still chalta hai but action nahi leta

## ⚙️ Configuration Settings

### Location Tracking Frequency
```javascript
// backgroundLocation.js mein settings
{
  timeInterval: 120000,      // 2 minutes
  distanceInterval: 30,      // 30 meters
  accuracy: Location.Accuracy.Balanced
}
```

### Office Radius
```javascript
// Default: 100 meters
// Change karne ke liye:
await AsyncStorage.setItem('checkRadius', JSON.stringify(200)); // 200 meters
```

### Notification Settings
```javascript
// Auto setup ho jata hai
// Android: High priority with vibration
// iOS: High priority with sound
```

## 🔍 Troubleshooting

### Problem 1: Auto Checkout Nahi Ho Rahi
**Check karein:**
```javascript
// 1. Background permission
const status = await getBackgroundLocationStatus();
console.log('Permissions:', status.permissions);

// 2. Office location set hai?
const officeLocation = await AsyncStorage.getItem('officeLocation');
console.log('Office Location:', officeLocation);

// 3. User data (shift) available hai?
const userData = await AsyncStorage.getItem('agentData');
console.log('User Data:', userData);

// 4. Shift end time check
const service = attendanceService;
const shiftEnded = await service.isShiftEnded();
console.log('Shift Ended?', shiftEnded);
```

### Problem 2: Location Updates Nahi Aa Rahe
```javascript
// Check if task registered hai
const hasStarted = await TaskManager.isTaskRegisteredAsync('background-location-task');
console.log('Task Running?', hasStarted);

// Restart karein
await stopBackgroundLocation();
await startBackgroundLocation();
```

### Problem 3: Notifications Nahi Aa Rahe
```javascript
// Notification permissions check
const { status } = await Notifications.getPermissionsAsync();
console.log('Notification Permission:', status);

// Manually test notification
await Notifications.scheduleNotificationAsync({
  content: {
    title: 'Test',
    body: 'Test notification',
  },
  trigger: null,
});
```

## 📊 Best Practices

### 1. Battery Management
- Background tracking automatically optimized hai
- Sirf zaroorat padne pe location check hota hai
- Distance-based updates battery save karte hain

### 2. User Privacy
- Location sirf attendance ke liye use hota hai
- Background mein notification dikhti hai
- User kisi bhi waqt disable kar sakta hai

### 3. Reliability
- Multiple fallbacks hain
- Manual checkout hamesha available hai
- Network errors gracefully handle hote hain

## 🎯 Integration Guide

### Attendance Screen Mein Integration
```javascript
import { startBackgroundLocation, stopBackgroundLocation } from '../utils/backgroundLocation';

// Check in ke baad start karein
const handleCheckIn = async () => {
  // ... check in logic
  await startBackgroundLocation();
};

// Check out ke baad stop karein
const handleCheckOut = async () => {
  // ... check out logic
  await stopBackgroundLocation();
};
```

### Settings Screen Mein Toggle
```javascript
const [autoCheckoutEnabled, setAutoCheckoutEnabled] = useState(false);

const toggleAutoCheckout = async (enabled) => {
  if (enabled) {
    const success = await startBackgroundLocation();
    setAutoCheckoutEnabled(success);
  } else {
    await stopBackgroundLocation();
    setAutoCheckoutEnabled(false);
  }
};
```

## 🔐 Security Notes

- Office location encrypted nahi hai (consider encrypting sensitive data)
- API calls mein authentication token automatically include hota hai
- Background task sirf valid session ke saath kaam karta hai

## 📞 Support

Koi problem ho to:
1. Console logs check karein
2. Background task status verify karein
3. Permissions re-request karein
4. App restart karein

---

**Yaad Rakhein:** Auto checkout ek backup feature hai. Manual checkout hamesha priority hai!
