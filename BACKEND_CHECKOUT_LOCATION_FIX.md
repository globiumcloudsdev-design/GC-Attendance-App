# 🔧 BACKEND FIX: checkOutLocation Validation Error

## ❌ Error:
```
Attendance validation failed: checkOutLocation: 
Cast to Object failed for value "Auto-checkout: Frontend Triggered" (type string) 
at path "checkOutLocation"
```

---

## 🎯 Problem:

Backend Mongoose model expects `checkOutLocation` as **GeoJSON object**, but code is sending **string**.

---

## ✅ Solution:

### Fix 1: Update performAutoCheckout Function

**File:** `/lib/autoAttendanceService.js`  
**Line:** ~310 (in `performAutoCheckout` function)

```javascript
// ❌ BEFORE (Wrong - String):
attendanceDoc.checkOutTime = currentTime;
attendanceDoc.checkOutLocation = "Auto-checkout: Frontend Triggered";

// ✅ AFTER (Correct - Object):
attendanceDoc.checkOutTime = currentTime;

// Get location from request body if available
const locationData = arguments[2]; // Third parameter passed from API route

if (locationData && locationData.latitude && locationData.longitude) {
  // Use actual location from frontend
  attendanceDoc.checkOutLocation = {
    type: "Point",
    coordinates: [locationData.longitude, locationData.latitude],
    address: locationData.address || "Auto-checkout location"
  };
} else {
  // Fallback if no location data
  attendanceDoc.checkOutLocation = {
    type: "Point",
    coordinates: [0, 0],
    address: "Auto-checkout: Location not available"
  };
}
```

---

### Fix 2: Update Function Signature

**File:** `/lib/autoAttendanceService.js`  
**Function:** `performAutoCheckout`

```javascript
// ❌ BEFORE:
export async function performAutoCheckout(attendance, currentTime = new Date()) {

// ✅ AFTER:
export async function performAutoCheckout(attendance, currentTime = new Date(), locationData = null) {
```

---

### Fix 3: Pass Location from API Route

**File:** `/app/api/attendance/frontend-auto-checkout/route.js`  
**Line:** ~60 (where `performAutoCheckout` is called)

```javascript
// ❌ BEFORE:
const result = await performAutoCheckout(attendance, now);

// ✅ AFTER:
// Extract location from request body
const { latitude, longitude, location, reason } = body;

const locationData = latitude && longitude ? {
  latitude,
  longitude,
  address: location || reason || "Auto-checkout location"
} : null;

const result = await performAutoCheckout(attendance, now, locationData);
```

---

## 📝 Complete Code Changes:

### 1. `/lib/autoAttendanceService.js`

```javascript
/**
 * AUTO CHECKOUT (single attendance)
 * @param {Object} attendance - Attendance document
 * @param {Date} currentTime - Current timestamp
 * @param {Object} locationData - Location data from frontend (optional)
 * @param {number} locationData.latitude - Latitude
 * @param {number} locationData.longitude - Longitude
 * @param {string} locationData.address - Address/description
 */
export async function performAutoCheckout(attendance, currentTime = new Date(), locationData = null) {
  try {
    if (!attendance) throw new Error("No attendance provided");

    const tz = APP_TZ;
    let attendanceDoc = attendance;
    if (!attendance._id) {
      attendanceDoc = await Attendance.findById(attendance._id);
      if (!attendanceDoc) throw new Error("Attendance not found");
    }

    attendanceDoc.checkOutTime = currentTime;
    
    // ✅ Handle checkOutLocation as GeoJSON object
    if (locationData && locationData.latitude && locationData.longitude) {
      attendanceDoc.checkOutLocation = {
        type: "Point",
        coordinates: [locationData.longitude, locationData.latitude],
        address: locationData.address || "Auto-checkout location"
      };
      console.log('✅ Auto-checkout location set:', {
        lat: locationData.latitude,
        lng: locationData.longitude,
        address: locationData.address
      });
    } else {
      // Fallback for missing location data
      attendanceDoc.checkOutLocation = {
        type: "Point",
        coordinates: [0, 0],
        address: "Auto-checkout: Location not available"
      };
      console.warn('⚠️ Auto-checkout without location data');
    }

    // ... rest of your existing code for calculating working minutes, overtime, etc.
    
    const totalWorkingMinutes = getTimeDifferenceInMinutes(attendanceDoc.checkInTime, currentTime);
    attendanceDoc.totalWorkingMinutes = totalWorkingMinutes;

    // ... (keep all your existing overtime/status logic) ...

    await attendanceDoc.save();

    const populated = await Attendance.findById(attendanceDoc._id)
      .populate(attendanceDoc.agent ? "agent" : "user")
      .populate("shift");

    const workingHours = (totalWorkingMinutes / 60).toFixed(1);
    let message = `Auto checked-out successfully! ✅ (Total: ${workingHours} hours)`;
    
    console.log("✅ performAutoCheckout:", { 
      attendanceId: populated._id.toString(), 
      status: populated.status, 
      workingHours,
      location: locationData ? `${locationData.latitude}, ${locationData.longitude}` : 'N/A'
    });

    return { success: true, message, attendance: populated, workingHours };
  } catch (err) {
    console.error("performAutoCheckout error:", err);
    return { success: false, error: err.message || String(err) };
  }
}
```

---

### 2. `/app/api/attendance/frontend-auto-checkout/route.js`

```javascript
export async function POST(request) {
  try {
    await connectDB();

    // Authentication
    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
    }
    const token = authHeader.replace("Bearer ", "");
    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.json({ success: false, message: "Invalid token" }, { status: 401 });

    const body = await request.json();
    
    // ✅ Extract location data from request
    const { 
      attendanceId, 
      userType = "agent",
      latitude,
      longitude,
      location,
      reason
    } = body;
    
    const userId = getUserIdFromToken(decoded);
    const { todayStart, todayEnd } = getTodayDateRange(APP_TZ);
    const now = moment().tz(APP_TZ).toDate();

    console.log("🎯 Frontend Auto Checkout Request:", { 
      userId, 
      attendanceId, 
      location: latitude && longitude ? `${latitude}, ${longitude}` : 'N/A',
      now: moment(now).format('DD/MM/YYYY hh:mm:ss A')
    });

    // ... existing attendance finding code ...

    let attendance;
    if (attendanceId) {
      attendance = await Attendance.findById(attendanceId).populate("shift").populate("agent").populate("user");
      if (!attendance) {
        return NextResponse.json({ success: false, message: "Attendance not found" }, { status: 404 });
      }
    } else {
      const query = { date: { $gte: todayStart, $lt: todayEnd } };
      if (userType === "agent") query.agent = userId; 
      else query.user = userId;
      attendance = await Attendance.findOne(query).populate("shift").populate("agent").populate("user");
      if (!attendance) {
        return NextResponse.json({ success: false, message: "No attendance record found for today." }, { status: 400 });
      }
    }

    // ... existing validation code ...

    if (!attendance.checkInTime) {
      return NextResponse.json({ success: false, message: "No check-in found for today." }, { status: 400 });
    }
    if (attendance.checkOutTime) {
      return NextResponse.json({ success: false, message: "Already checked-out." }, { status: 400 });
    }

    // Check shift end
    if (attendance.shift && attendance.shift.endTime) {
      const shiftEnded = hasShiftEndedSmart(attendance.shift.endTime, now, APP_TZ);
      if (!shiftEnded) {
        return NextResponse.json({ 
          success: false, 
          message: `Auto checkout not allowed yet. Shift ends at ${attendance.shift.endTime}` 
        }, { status: 400 });
      }
    }

    // ✅ Prepare location data
    const locationData = latitude && longitude ? {
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      address: location || reason || "Auto-checkout location"
    } : null;

    // ✅ Perform auto checkout with location
    const result = await performAutoCheckout(attendance, now, locationData);
    
    if (!result.success) {
      return NextResponse.json({ 
        success: false, 
        message: result.error || "Auto checkout failed" 
      }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: result.message,
      data: result.attendance,
      summary: {
        workingHours: result.workingHours,
        status: result.attendance?.status || 'present'
      }
    });

  } catch (err) {
    console.error("POST /api/attendance/frontend-auto-checkout error:", err);
    return NextResponse.json({ 
      success: false, 
      message: err.message || String(err) 
    }, { status: 500 });
  }
}
```

---

## 🎯 Summary of Changes:

### Backend Files to Update:

1. **`/lib/autoAttendanceService.js`**
   - Line 10: `export const APP_TZ = "Asia/Karachi";`
   - Function `performAutoCheckout`: Add third parameter `locationData`
   - Replace string assignment with GeoJSON object

2. **`/app/api/attendance/frontend-auto-checkout/route.js`**
   - Extract `latitude`, `longitude`, `location` from request body
   - Create `locationData` object
   - Pass to `performAutoCheckout(attendance, now, locationData)`

---

## ✅ After Fix:

**Before:**
```javascript
checkOutLocation: "Auto-checkout: Frontend Triggered" // ❌ Error
```

**After:**
```javascript
checkOutLocation: {
  type: "Point",
  coordinates: [67.0710796, 24.9614091], // [lng, lat]
  address: "Auto-checkout location"
} // ✅ Success
```

---

## 🧪 Testing:

After backend fix:

1. Frontend triggers auto checkout
2. Backend receives: `{ latitude: 24.96, longitude: 67.07 }`
3. Backend creates GeoJSON object
4. Saves successfully
5. Response: `{ success: true, message: "Auto checked-out successfully! ✅" }`

---

## 🚀 Priority:

**HIGH** - This is blocking auto checkout from working.

Fix both:
1. ✅ `APP_TZ` timezone issue
2. ✅ `checkOutLocation` GeoJSON format

Then everything will work perfectly! 🎉
