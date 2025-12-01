# 🔧 BACKEND FIX REQUIRED

## Error: `Invalid time zone specified: :UTC`

**Location:** `/app/api/attendance/frontend-auto-checkout/route.js` (Backend - Next.js)

---

## 🚨 Problem:

Backend code mein timezone variable wrong format mein hai:

```javascript
// ❌ WRONG - Yeh error de raha hai
const APP_TZ = ":UTC";  // Invalid format!

// Yeh line error de rahi hai:
now.toLocaleString("en-PK", { timeZone: APP_TZ })
// Error: Invalid time zone specified: :UTC
```

---

## ✅ Solution:

Backend file mein `APP_TZ` variable fix karo:

### File: `/lib/autoAttendanceService.js` (Backend)

```javascript
// ❌ BEFORE (Wrong)
export const APP_TZ = ":UTC";

// ✅ AFTER (Correct)
export const APP_TZ = "Asia/Karachi";
```

### File: `/app/api/attendance/frontend-auto-checkout/route.js` (Backend)

Line 19 ke around:
```javascript
// ❌ BEFORE
console.log("🎯 Frontend Auto Checkout Request:", { 
  userId, 
  attendanceId, 
  now: now.toLocaleString("en-PK", { timeZone: APP_TZ }) // Error yahan
});

// ✅ AFTER (Fix 1: Use Asia/Karachi directly)
console.log("🎯 Frontend Auto Checkout Request:", { 
  userId, 
  attendanceId, 
  now: now.toLocaleString("en-PK", { timeZone: "Asia/Karachi" })
});

// OR Fix 2: Remove timeZone parameter
console.log("🎯 Frontend Auto Checkout Request:", { 
  userId, 
  attendanceId, 
  now: moment().tz("Asia/Karachi").format('YYYY-MM-DD HH:mm:ss')
});
```

---

## 🔍 Complete Backend Fix:

### Option 1: Fix APP_TZ Variable

**File:** `/lib/autoAttendanceService.js`

```javascript
// Change this line:
export const APP_TZ = ":UTC";  // ❌ Wrong

// To this:
export const APP_TZ = "Asia/Karachi";  // ✅ Correct
```

### Option 2: Fix the Console Log (Quick Fix)

**File:** `/app/api/attendance/frontend-auto-checkout/route.js`

Find line 19 (approximately):
```javascript
// BEFORE:
console.log("🎯 Frontend Auto Checkout Request:", { 
  userId, 
  attendanceId, 
  now: now.toLocaleString("en-PK", { timeZone: APP_TZ })  // ❌ Error
});

// AFTER:
console.log("🎯 Frontend Auto Checkout Request:", { 
  userId, 
  attendanceId, 
  now: moment(now).tz("Asia/Karachi").format('DD/MM/YYYY hh:mm:ss A')  // ✅ Fixed
});
```

---

## 🎯 Root Cause:

`toLocaleString()` expects valid IANA timezone like:
- ✅ `"Asia/Karachi"`
- ✅ `"UTC"`
- ✅ `"America/New_York"`

But NOT:
- ❌ `":UTC"` (colon prefix is invalid)
- ❌ `"PKT"` (abbreviation not supported)
- ❌ `"+05:00"` (offset not supported in toLocaleString)

---

## 📝 Quick Fix Commands:

### Backend Terminal:

```bash
# Open the file
code lib/autoAttendanceService.js

# Find and replace
# OLD: export const APP_TZ = ":UTC";
# NEW: export const APP_TZ = "Asia/Karachi";

# Save and restart backend
npm run dev
```

---

## ✅ Verification:

After fix, console should show:
```
🎯 Frontend Auto Checkout Request: {
  userId: '690b388f73951e02bc79d07d',
  attendanceId: '...',
  now: '14/11/2025 6:29:31 PM'  // ✅ No error
}
```

Instead of:
```
POST /api/attendance/frontend-auto-checkout error: 
RangeError: Invalid time zone specified: :UTC  // ❌ Error
```

---

## 🔧 Alternative Fix (If you can't modify lib file):

**In route.js only:**

```javascript
// Line 19 - Change from:
now: now.toLocaleString("en-PK", { timeZone: APP_TZ })

// To:
now: moment(now).format('DD/MM/YYYY hh:mm:ss A')
// or
now: now.toLocaleString("en-PK", { timeZone: "Asia/Karachi" })
// or simply:
now: now.toString()
```

---

## 🎉 Summary:

**Frontend (Mobile App):** ✅ Fixed!
- Import error resolved
- `attendanceService.getCurrentCheckoutRadius()` working

**Backend (Next.js):** ⚠️ Needs fix!
- Change `APP_TZ = ":UTC"` to `APP_TZ = "Asia/Karachi"`
- OR fix the console.log line to not use APP_TZ

**After backend fix, auto checkout will work perfectly!** 🚀
