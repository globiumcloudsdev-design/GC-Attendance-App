# 📏 Checkout Radius Configuration Guide

## 🎯 Overview

Ab aap **easily** auto checkout radius set kar sakte hain. Default radius **1 meter** hai (bilkul accurate!).

---

## ⚙️ Configuration Methods

### Method 1: Config File (Recommended for Default)

**File:** `src/config/autoCheckoutConfig.js`

```javascript
export const AUTO_CHECKOUT_CONFIG = {
  // 🔥 Change this value
  CHECKOUT_RADIUS: 1,  // in meters
  
  // Other settings...
};
```

**Radius values:**
- `1` meter = Bilkul accurate (current default) ✅
- `10` meters = Small office
- `50` meters = Medium office
- `100` meters = Large office with parking
- `200` meters = Campus

**When to use:**
- App ke default radius set karna ho
- Sab users ke liye same radius chahiye
- Production deployment ke liye

---

### Method 2: UI Component (Best for Users)

**Component:** `CheckoutRadiusSettings.js`

**Integration Example:**

```javascript
// src/screens/SettingsScreen.js
import React from 'react';
import { ScrollView } from 'react-native';
import CheckoutRadiusSettings from '../components/CheckoutRadiusSettings';

const SettingsScreen = () => {
  const handleRadiusUpdate = (newRadius) => {
    console.log('Radius updated to:', newRadius);
    // Optional: Restart background tracking with new radius
  };

  return (
    <ScrollView>
      {/* Other settings */}
      
      <CheckoutRadiusSettings 
        onRadiusUpdate={handleRadiusUpdate}
      />
      
      {/* More settings */}
    </ScrollView>
  );
};
```

**Features:**
- ✅ Current radius display
- ✅ Text input for custom value
- ✅ Quick preset buttons (1m, 10m, 50m, 100m)
- ✅ Recommendations
- ✅ Instant update

---

### Method 3: Programmatic (For Advanced Users)

```javascript
import { attendanceService } from './services/attendanceService';

// Set radius
await attendanceService.setCheckRadiusInStorage(50); // 50 meters

// Get current radius
const result = await attendanceService.getCurrentCheckoutRadius();
console.log('Current radius:', result.radius); // 50
```

---

## 🔍 How Radius Works

### Distance Calculation:

```javascript
// Example office location
const officeLocation = {
  latitude: 24.8607,
  longitude: 67.0011
};

// Current user location
const currentLocation = {
  latitude: 24.8608,
  longitude: 67.0012
};

// Calculate distance (Haversine formula)
const distance = calculateDistance(
  officeLocation.latitude,
  officeLocation.longitude,
  currentLocation.latitude,
  currentLocation.longitude
);

// Result: distance = 15 meters (example)
```

### Checkout Logic:

```javascript
const checkRadius = 1; // 1 meter (from config)

if (distance > checkRadius) {
  // 15m > 1m = TRUE
  // User is OUTSIDE office
  // ✅ Trigger auto checkout (if other conditions met)
} else {
  // User is INSIDE office
  // ❌ No auto checkout
}
```

---

## 📊 Radius Comparison

| Radius | Accuracy | Use Case | Example |
|--------|----------|----------|---------|
| **1m** | Very High | Testing, exact boundary | ✅ **Current Default** |
| **10m** | High | Small office (1-2 rooms) | Office door |
| **50m** | Medium | Medium office + parking | Office building |
| **100m** | Low | Large office campus | Office + parking + gate |
| **200m** | Very Low | Multi-building campus | Full campus area |

---

## 🎯 Real World Examples

### Example 1: Small Office (1 meter - Current Default)

```
Office Location: 24.8607, 67.0011
Radius: 1 meter

User at office door (24.8607, 67.0011): 
  Distance = 0m ❌ Inside (no checkout)

User steps outside (24.86071, 67.00111):
  Distance = 1.5m ✅ Outside (checkout!)
```

**Perfect for:** Exact attendance tracking

---

### Example 2: Medium Office (50 meters)

```
Office Location: 24.8607, 67.0011
Radius: 50 meters

User at parking (24.8609, 67.0013):
  Distance = 35m ❌ Inside (no checkout)

User leaves parking (24.8612, 67.0015):
  Distance = 65m ✅ Outside (checkout!)
```

**Perfect for:** Office with parking area

---

### Example 3: Large Campus (100 meters)

```
Office Location: 24.8607, 67.0011
Radius: 100 meters

User at cafeteria (24.8615, 67.0018):
  Distance = 90m ❌ Inside (no checkout)

User at main gate (24.8620, 67.0025):
  Distance = 150m ✅ Outside (checkout!)
```

**Perfect for:** Large office buildings

---

## 🔧 Priority Order

Radius is selected in this order:

1. **AsyncStorage** (user set via UI)
2. **Config File** (`AUTO_CHECKOUT_CONFIG.CHECKOUT_RADIUS`)
3. **Fallback** (1 meter hardcoded)

```javascript
// Priority demonstration
async getCheckRadiusFromStorage() {
  // 1. Check AsyncStorage (highest priority)
  const storedRadius = await AsyncStorage.getItem('checkRadius');
  if (storedRadius) return JSON.parse(storedRadius);
  
  // 2. Use config file
  return AUTO_CHECKOUT_CONFIG.CHECKOUT_RADIUS;
  
  // 3. Fallback (in catch block)
  // return 1;
}
```

---

## 💡 Best Practices

### 1. Start with 1 meter (Testing)
```javascript
// Current default - perfect for testing
CHECKOUT_RADIUS: 1
```
- Most accurate
- See exactly when checkout triggers
- Good for development

### 2. Increase for Production
```javascript
// After testing, increase based on office size
CHECKOUT_RADIUS: 50  // Medium office
```
- Accounts for GPS accuracy
- Prevents false triggers
- Better user experience

### 3. User Customization
```javascript
// Let users set their own radius
<CheckoutRadiusSettings />
```
- Different offices have different sizes
- User preference
- Flexibility

---

## 🧪 Testing Different Radius

### Test 1 meter:
```bash
1. Set radius to 1m
2. Check in at office
3. Walk 2 meters away
4. Wait for shift end
5. Should auto checkout ✅
```

### Test 50 meters:
```bash
1. Set radius to 50m
2. Check in at office
3. Walk to parking (30m away)
4. Wait - NO checkout ❌ (still inside)
5. Walk outside gate (60m away)
6. Should auto checkout ✅
```

---

## 📱 UI Screenshots Flow

### Settings Screen:
```
┌──────────────────────────────────┐
│  📏 Auto Checkout Radius         │
├──────────────────────────────────┤
│  Current Radius: 1 meters        │
│  Auto checkout triggers when     │
│  you're 1m away from office      │
├──────────────────────────────────┤
│  Set New Radius (meters):        │
│  [       1        ]              │
├──────────────────────────────────┤
│  Quick Presets:                  │
│  [1m]  [10m]  [50m]  [100m]     │
├──────────────────────────────────┤
│  💡 Recommendations:             │
│  • 1m - Most accurate            │
│  • 10-20m - Small office         │
│  • 50-100m - Medium office       │
│  • 100-200m - Large campus       │
├──────────────────────────────────┤
│     [Update Radius]              │
└──────────────────────────────────┘
```

---

## 🎯 Summary

**Current Setup:**
- ✅ Default radius: **1 meter** (most accurate)
- ✅ Easy to change via config file
- ✅ Users can customize via UI
- ✅ Stored in AsyncStorage
- ✅ Fallback protection

**To Change Radius:**

**Option 1 (Quick):** Edit config file
```javascript
// src/config/autoCheckoutConfig.js
CHECKOUT_RADIUS: 50  // Change to 50 meters
```

**Option 2 (UI):** Use settings component
```javascript
<CheckoutRadiusSettings />
// User can select: 1m, 10m, 50m, 100m or custom
```

**Option 3 (Code):** Programmatic
```javascript
await attendanceService.setCheckRadiusInStorage(75);
```

---

**Samajh gaya bhai? Abhi 1 meter hai, baad mein easily badha sakte ho! 🚀**
