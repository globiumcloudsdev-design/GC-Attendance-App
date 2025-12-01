// /lib/autoAttendanceService.js
// ✅ FIXED VERSION - performAutoCheckout function with Location Support

import Attendance from "@/Models/Attendance";
import moment from "moment-timezone";

// ✅ FIX 1: Hardcode timezone (no process.env.TZ)
export const APP_TZ = "Asia/Karachi";

/**
 * Utility: minutes difference between two Date objects
 */
export function getTimeDifferenceInMinutes(start, end) {
  if (!start || !end) return 0;
  const a = moment(start);
  const b = moment(end);
  return Math.max(0, b.diff(a, "minutes"));
}

/**
 * AUTO CHECKOUT (single attendance) - ✅ FIXED VERSION
 * 
 * @param {Object} attendance - Attendance document
 * @param {Date} currentTime - Current timestamp
 * @param {Object} locationData - Location data from frontend (OPTIONAL)
 * @param {number} locationData.latitude - Latitude
 * @param {number} locationData.longitude - Longitude  
 * @param {string} locationData.address - Address/description
 * 
 * @returns {Object} { success, message, attendance, workingHours, overtimeMinutes, finalStatus }
 */
export async function performAutoCheckout(attendance, currentTime = new Date(), locationData = null) {
  try {
    if (!attendance) {
      throw new Error("No attendance provided");
    }

    const tz = APP_TZ;
    
    // Ensure we have a mongoose document
    let attendanceDoc = attendance;
    if (!attendance._id) {
      attendanceDoc = await Attendance.findById(attendance._id);
      if (!attendanceDoc) {
        throw new Error("Attendance not found");
      }
    }

    console.log('🔄 Processing auto checkout:', {
      attendanceId: attendanceDoc._id,
      checkInTime: attendanceDoc.checkInTime,
      hasLocation: !!locationData
    });

    // ============================================================
    // STEP 1: Set Check-Out Time
    // ============================================================
    attendanceDoc.checkOutTime = currentTime;

    // ============================================================
    // STEP 2: Set Check-Out Location (✅ FIXED - GeoJSON Format)
    // ============================================================
    if (locationData && locationData.latitude && locationData.longitude) {
      // ✅ Use actual location from frontend
      attendanceDoc.checkOutLocation = {
        type: "Point",
        coordinates: [
          parseFloat(locationData.longitude), // GeoJSON format: [lng, lat]
          parseFloat(locationData.latitude)
        ],
        address: locationData.address || "Auto-checkout location"
      };
      
      console.log('✅ Auto-checkout location set:', {
        lat: locationData.latitude,
        lng: locationData.longitude,
        address: locationData.address
      });
    } else {
      // ✅ Fallback if no location data provided
      attendanceDoc.checkOutLocation = {
        type: "Point",
        coordinates: [0, 0],
        address: "Auto-checkout: Location not available"
      };
      
      console.warn('⚠️ Auto-checkout without location data - using fallback');
    }

    // ============================================================
    // STEP 3: Calculate Total Working Minutes
    // ============================================================
    const totalWorkingMinutes = getTimeDifferenceInMinutes(
      attendanceDoc.checkInTime, 
      currentTime
    );
    
    attendanceDoc.totalWorkingMinutes = totalWorkingMinutes;
    
    console.log('⏱️ Working time calculated:', {
      checkIn: moment(attendanceDoc.checkInTime).format('HH:mm:ss'),
      checkOut: moment(currentTime).format('HH:mm:ss'),
      totalMinutes: totalWorkingMinutes,
      hours: (totalWorkingMinutes / 60).toFixed(2)
    });

    // ============================================================
    // STEP 4: Calculate Overtime & Early Checkout
    // ============================================================
    let isOvertime = false;
    let overtimeMinutes = 0;
    let isEarlyCheckout = false;
    let earlyCheckoutMinutes = 0;

    if (attendanceDoc.shift) {
      const shift = attendanceDoc.shift;
      const checkInDate = moment(attendanceDoc.checkInTime).tz(tz);
      
      // Parse shift start and end times
      const [sh, sm] = (shift.startTime || "00:00").split(":").map(Number);
      const [eh, em] = (shift.endTime || "00:00").split(":").map(Number);
      
      let shiftStart = moment(checkInDate).tz(tz)
        .startOf("day")
        .hour(sh)
        .minute(sm)
        .second(0);
        
      let shiftEnd = moment(checkInDate).tz(tz)
        .startOf("day")
        .hour(eh)
        .minute(em)
        .second(0);

      // Handle overnight shifts (e.g., 11 PM to 6 AM)
      if (shiftEnd.isSameOrBefore(shiftStart)) {
        shiftEnd = shiftEnd.add(1, "day");
      }

      const checkOutMoment = moment(currentTime).tz(tz);

      // Check for overtime
      if (checkOutMoment.isAfter(shiftEnd)) {
        isOvertime = true;
        overtimeMinutes = getTimeDifferenceInMinutes(shiftEnd.toDate(), currentTime);
        console.log('🕐 Overtime detected:', {
          shiftEnd: shiftEnd.format('HH:mm'),
          checkOut: checkOutMoment.format('HH:mm'),
          overtimeMinutes
        });
      }

      // Check for early checkout
      if (checkOutMoment.isBefore(shiftEnd)) {
        isEarlyCheckout = true;
        earlyCheckoutMinutes = getTimeDifferenceInMinutes(currentTime, shiftEnd.toDate());
        console.log('⏰ Early checkout detected:', {
          shiftEnd: shiftEnd.format('HH:mm'),
          checkOut: checkOutMoment.format('HH:mm'),
          earlyMinutes: earlyCheckoutMinutes
        });
      }
    }

    // ============================================================
    // STEP 5: Determine Final Status
    // ============================================================
    let finalStatus = attendanceDoc.status || "present";
    const requiredMinutesForFullDay = 4 * 60; // 4 hours minimum

    if (totalWorkingMinutes === 0) {
      finalStatus = "absent";
      console.log('❌ Status: Absent (0 working minutes)');
    } else if (totalWorkingMinutes < requiredMinutesForFullDay) {
      finalStatus = "half_day";
      console.log('📊 Status: Half Day (less than 4 hours)');
    } else {
      finalStatus = "present";
      console.log('✅ Status: Present (full day)');
    }

    // ============================================================
    // STEP 6: Update Attendance Document
    // ============================================================
    attendanceDoc.isOvertime = isOvertime;
    attendanceDoc.overtimeMinutes = overtimeMinutes;
    attendanceDoc.isEarlyCheckout = isEarlyCheckout;
    attendanceDoc.earlyCheckoutMinutes = earlyCheckoutMinutes;
    attendanceDoc.status = finalStatus;
    attendanceDoc.autoCheckedOut = true;
    attendanceDoc.notes = `Auto checked-out via frontend at ${moment(currentTime).tz(tz).format("HH:mm:ss")}`;

    // ============================================================
    // STEP 7: Save to Database
    // ============================================================
    await attendanceDoc.save();
    console.log('💾 Attendance saved to database');

    // ============================================================
    // STEP 8: Populate and Return
    // ============================================================
    const populated = await Attendance.findById(attendanceDoc._id)
      .populate(attendanceDoc.agent ? "agent" : "user")
      .populate("shift");

    const workingHours = (totalWorkingMinutes / 60).toFixed(1);
    
    // Generate success message
    let message = `Auto checked-out successfully! ✅ (Total: ${workingHours} hours)`;
    
    if (isOvertime) {
      message = `Auto checked-out successfully! 🕒 (Overtime: ${overtimeMinutes} minutes, Total: ${workingHours} hours)`;
    } else if (finalStatus === "half_day") {
      message = `Auto checked-out successfully! 📊 (Half Day: ${workingHours} hours)`;
    } else if (finalStatus === "absent") {
      message = `Auto checked-out, but marked absent (0 working minutes).`;
    }

    console.log('✅ Auto checkout completed successfully:', { 
      attendanceId: populated._id.toString(), 
      status: populated.status, 
      workingHours,
      overtime: overtimeMinutes,
      location: locationData ? `${locationData.latitude}, ${locationData.longitude}` : 'N/A'
    });

    return { 
      success: true, 
      message, 
      attendance: populated, 
      workingHours, 
      overtimeMinutes, 
      finalStatus 
    };

  } catch (err) {
    console.error("❌ performAutoCheckout error:", err);
    console.error("Error stack:", err.stack);
    
    return { 
      success: false, 
      error: err.message || String(err) 
    };
  }
}

// Export other utility functions (keep your existing code)
export function getTodayDateRange(tz = APP_TZ) {
  const now = moment().tz(tz);
  const todayStart = now.clone().startOf("day").toDate();
  const todayEnd = now.clone().endOf("day").toDate();
  return { todayStart, todayEnd, now: now.toDate() };
}

export function hasShiftEndedSmart(shiftEndTime, currentTime = new Date(), tz = APP_TZ) {
  if (!shiftEndTime) return true;
  
  try {
    const now = moment(currentTime).tz(tz);
    const [eh, em] = shiftEndTime.split(":").map(Number);
    const shiftEnd = now.clone().startOf("day").hour(eh).minute(em).second(0);
    
    return now.isAfter(shiftEnd);
  } catch (err) {
    console.error("hasShiftEndedSmart error:", err);
    return true;
  }
}

// ... keep rest of your existing functions (markAutoAbsent, etc.)
