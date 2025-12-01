# 📏 Auto Checkout Radius Settings Guide

## 🎯 Checkout Radius Kya Hai?

**Checkout Radius** = Office se kitne **METERS** door jane pe auto checkout ho

```
Example:
- Radius = 1 meter → Office se 1m+ door = Auto checkout
- Radius = 30 meters → Office se 30m+ door = Auto checkout
- Radius = 100 meters → Office se 100m+ door = Auto checkout
```

---

## 🔧 3 Ways to Set Radius

### Method 1: **Config File** (Recommended for Production)
**File:** `src/config/autoCheckoutConfig.js`

```javascript
export const AUTO_CHECKOUT_CONFIG = {
  // Change this value for production
  CHECKOUT_RADIUS: 1,  // 👈 YAHAN CHANGE KARO!
  
  // Examples:
  // CHECKOUT_RADIUS: 1,    // Testing (very sensitive)
  // CHECKOUT_RADIUS: 30,   // Normal office (small building)
  // CHECKOUT_RADIUS: 100,  // Large office complex
  // CHECKOUT_RADIUS: 500,  // Campus/Factory
};
```

**Testing ke liye:**
```javascript
CHECKOUT_RADIUS: 1,  // ✅ ABHI YEH SET HAI
```

**Production ke liye:**
```javascript
CHECKOUT_RADIUS: 100,  // Recommended
```

---

### Method 2: **App Settings UI** (User Can Change)
**File:** `src/components/CheckoutRadiusSettings.js`

User app mein ja kar khud radius set kar sakta hai:

```
Settings → Auto Checkout → Radius Settings
- Current: 1 meter
- Preset: [1m] [10m] [50m] [100m]
- Custom: ___ meters
```

**Code:**
```javascript
import { CheckoutRadiusSettings } from './components/CheckoutRadiusSettings';

<CheckoutRadiusSettings />
```

---

### Method 3: **Programmatically** (In Code)
```javascript
import { 
  setCheckRadiusInStorage,
  getCheckRadiusFromStorage,
  getCurrentCheckoutRadius 
} from './services/attendanceService';

// Set radius to 50 meters
await setCheckRadiusInStorage(50);

// Get current radius
const radius = await getCurrentCheckoutRadius();
console.log('Current radius:', radius, 'meters');
```

---

## 🎯 **CURRENT SETTING** (Ab Kya Set Hai)

### Check Karo Current Radius:

**File:** `src/config/autoCheckoutConfig.js`
```javascript
CHECKOUT_RADIUS: 1  // 👈 ABHI YEH HAI
```

**Priority Order:**
```
1. AsyncStorage (user ne app mein set kiya) 
   ↓ (agar nahi hai to)
2. Config File (autoCheckoutConfig.js)
   ↓ (agar nahi hai to)
3. Fallback (1 meter)
```

---

## 📍 Testing vs Production Values

### For **TESTING**:
```javascript
// src/config/autoCheckoutConfig.js

CHECKOUT_RADIUS: 1,  // ✅ Best for testing
```

**Why 1 meter?**
- ✅ Easy to test (just walk few steps)
- ✅ Quick verification
- ✅ Don't need to go far

**How to test:**
1. Check in at office
2. Wait for shift to end (or change shift time)
3. Walk 2-3 steps away
4. Auto checkout triggers! 🎉

---

### For **PRODUCTION**:
```javascript
// src/config/autoCheckoutConfig.js

CHECKOUT_RADIUS: 100,  // ✅ Recommended
// or
CHECKOUT_RADIUS: 50,   // For smaller offices
```

**Why 100 meters?**
- ✅ Won't trigger by just moving around in office
- ✅ Triggers when actually leaving building
- ✅ Covers parking area
- ✅ No false positives

**Reference:**
- 10 meters = Small room
- 30 meters = Office floor
- 50 meters = Small building
- **100 meters** = Office building + parking ✅
- 200 meters = Large complex
- 500 meters = Campus/Factory

---

## 🔄 How to Change for Production

### Step 1: Open Config File
```bash
src/config/autoCheckoutConfig.js
```

### Step 2: Change Value
```javascript
// BEFORE (Testing)
CHECKOUT_RADIUS: 1,

// AFTER (Production)
CHECKOUT_RADIUS: 100,  // 👈 Change this
```

### Step 3: Save & Restart App
```bash
# Metro bundler will reload automatically
# Or restart manually
```

### Step 4: Verify
```javascript
// In your app, check current radius:
import { getCurrentCheckoutRadius } from './services/attendanceService';

const radius = await getCurrentCheckoutRadius();
console.log('✅ Production radius:', radius, 'meters');
```

---

## 🧪 Testing Different Radius Values

### Test Script:
```javascript
import { setCheckRadiusInStorage, getCurrentCheckoutRadius } from './services/attendanceService';

// Test 1: Very sensitive (1m)
await setCheckRadiusInStorage(1);
console.log('Test radius:', await getCurrentCheckoutRadius());
// Walk 2 steps → Should trigger

// Test 2: Normal (50m)
await setCheckRadiusInStorage(50);
console.log('Test radius:', await getCurrentCheckoutRadius());
// Walk to parking → Should trigger

// Test 3: Large (100m)
await setCheckRadiusInStorage(100);
console.log('Test radius:', await getCurrentCheckoutRadius());
// Leave building → Should trigger
```

---

## 📊 Distance Calculation

**How app calculates distance:**

```javascript
// Office Location
const office = {
  latitude: 24.8607,
  longitude: 67.0011
};

// Your Current Location
const current = {
  latitude: 24.8615,  // You moved
  longitude: 67.0020
};

// Calculate distance (Haversine formula)
const distance = getDistance(
  current.latitude,
  current.longitude,
  office.latitude,
  office.longitude
);

console.log('Distance:', distance, 'meters');

// Check if outside radius
if (distance > CHECKOUT_RADIUS) {
  console.log('🚨 OUTSIDE OFFICE - AUTO CHECKOUT!');
} else {
  console.log('✅ Still in office');
}
```

---

## 🎯 **QUICK CHANGE GUIDE**

### For **TESTING NOW**:
```javascript
// src/config/autoCheckoutConfig.js
CHECKOUT_RADIUS: 1,  // ✅ ALREADY SET
```

### For **PRODUCTION LATER**:
```javascript
// src/config/autoCheckoutConfig.js
CHECKOUT_RADIUS: 100,  // 👈 CHANGE TO THIS
```

**That's it! Sirf yeh ek line change karna hai!** 🎉

---

## 📱 User Can Also Change (Optional)

Agar chahte ho ke **user khud radius set kare**, to UI component use karo:

```javascript
// In SettingsScreen.js or ProfileScreen.js

import { CheckoutRadiusSettings } from '../components/CheckoutRadiusSettings';

export default function SettingsScreen() {
  return (
    <View>
      <Text>Auto Checkout Settings</Text>
      <CheckoutRadiusSettings />
    </View>
  );
}
```

---

## 🔍 Current Radius Check Karo

### Console mein check:
```javascript
import { getCronTaskStats } from './utils/backgroundLocation';

const stats = await getCronTaskStats();
console.log('Current checkout radius:', stats.checkoutRadius);
// Output: "1 meters" or "100 meters"
```

### App mein display:
```javascript
import { getCurrentCheckoutRadius } from './services/attendanceService';

const CurrentRadiusDisplay = () => {
  const [radius, setRadius] = useState(0);
  
  useEffect(() => {
    getCurrentCheckoutRadius().then(setRadius);
  }, []);
  
  return (
    <Text>Current Radius: {radius} meters</Text>
  );
};
```

---

## ⚠️ Important Notes

1. **Testing**: 1 meter = Easy testing (current)
2. **Production**: 100 meters = Realistic usage
3. **User Setting**: Priority over config file
4. **No need to go 30m**: Agar 1m set hai to 2 steps kaafi hain!

---

## 🎉 Summary

**ABHI TESTING KE LIYE:**
```
✅ Radius = 1 meter (already set)
✅ Just walk 2-3 steps
✅ Auto checkout will trigger
✅ No need to go far!
```

**BAAD MEIN PRODUCTION KE LIYE:**
```
📝 Open: src/config/autoCheckoutConfig.js
🔧 Change: CHECKOUT_RADIUS: 1 → CHECKOUT_RADIUS: 100
💾 Save file
🔄 Restart app
✅ Done!
```

**SIMPLE HAI BHAI! Abhi 1 meter pe test karo, baad mein production mein sirf ek line change karni hai!** 🚀
