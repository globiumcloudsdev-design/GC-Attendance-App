// /app/api/attendance/frontend-auto-checkout/route.js
// ✅ FIXED VERSION - Auto Checkout API with Location Support

import { APP_TZ, getTodayDateRange, hasShiftEndedSmart, performAutoCheckout } from "@/lib/autoAttendanceService";
import { getUserIdFromToken, verifyToken } from "@/lib/jwt";
import connectDB from "@/lib/mongodb";
import Attendance from "@/Models/Attendance";
import moment from "moment-timezone";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    await connectDB();

    // ============================================================
    // STEP 1: Authentication
    // ============================================================
    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ 
        success: false, 
        message: "Not authenticated" 
      }, { status: 401 });
    }
    
    const token = authHeader.replace("Bearer ", "");
    const decoded = verifyToken(token);
    
    if (!decoded) {
      return NextResponse.json({ 
        success: false, 
        message: "Invalid token" 
      }, { status: 401 });
    }

    // ============================================================
    // STEP 2: Extract Request Data
    // ============================================================
    const body = await request.json();
    const { 
      attendanceId, 
      userType = "agent",
      latitude,      // ✅ Get location from frontend
      longitude,     // ✅ Get location from frontend
      location,      // ✅ Address/description
      reason         // ✅ Reason for checkout
    } = body;
    
    const userId = getUserIdFromToken(decoded);
    const { todayStart, todayEnd } = getTodayDateRange(APP_TZ);
    const now = moment().tz(APP_TZ).toDate();

    // ✅ Fixed: Better logging without timezone error
    console.log("🎯 Frontend Auto Checkout Request:", { 
      userId, 
      attendanceId,
      location: latitude && longitude ? `${latitude}, ${longitude}` : 'N/A',
      timestamp: moment(now).format('DD/MM/YYYY hh:mm:ss A')
    });

    // ============================================================
    // STEP 3: Find Attendance Record
    // ============================================================
    let attendance;
    
    if (attendanceId) {
      // Find by specific ID
      attendance = await Attendance.findById(attendanceId)
        .populate("shift")
        .populate("agent")
        .populate("user");
        
      if (!attendance) {
        return NextResponse.json({ 
          success: false, 
          message: "Attendance not found" 
        }, { status: 404 });
      }
    } else {
      // Find today's attendance
      const query = { 
        date: { $gte: todayStart, $lt: todayEnd } 
      };
      
      if (userType === "agent") {
        query.agent = userId;
      } else {
        query.user = userId;
      }
      
      attendance = await Attendance.findOne(query)
        .populate("shift")
        .populate("agent")
        .populate("user");
        
      if (!attendance) {
        return NextResponse.json({ 
          success: false, 
          message: "No attendance record found for today." 
        }, { status: 400 });
      }
    }

    // ============================================================
    // STEP 4: Validation Checks
    // ============================================================
    
    // Check if user has checked in
    if (!attendance.checkInTime) {
      return NextResponse.json({ 
        success: false, 
        message: "No check-in found for today. Please check in first." 
      }, { status: 400 });
    }
    
    // Check if already checked out
    if (attendance.checkOutTime) {
      const checkOutTime = moment(attendance.checkOutTime).format('hh:mm:ss A');
      return NextResponse.json({ 
        success: false, 
        message: `Already checked-out at ${checkOutTime}.` 
      }, { status: 400 });
    }

    // ============================================================
    // STEP 5: Check Shift End Condition
    // ============================================================
    if (attendance.shift && attendance.shift.endTime) {
      const shiftEnded = hasShiftEndedSmart(attendance.shift.endTime, now, APP_TZ);
      
      if (!shiftEnded) {
        return NextResponse.json({ 
          success: false, 
          message: `Auto checkout not allowed yet. Shift ends at ${attendance.shift.endTime}.` 
        }, { status: 400 });
      }
      
      console.log(`✅ Shift ended validation passed (Shift: ${attendance.shift.name}, End: ${attendance.shift.endTime})`);
    }

    // ============================================================
    // STEP 6: Prepare Location Data
    // ============================================================
    const locationData = latitude && longitude ? {
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      address: location || reason || "Auto-checkout location"
    } : null;

    if (locationData) {
      console.log('📍 Auto-checkout with location:', {
        lat: locationData.latitude,
        lng: locationData.longitude,
        address: locationData.address
      });
    } else {
      console.warn('⚠️ Auto-checkout without location data');
    }

    // ============================================================
    // STEP 7: Perform Auto Checkout
    // ============================================================
    const result = await performAutoCheckout(attendance, now, locationData);
    
    if (!result.success) {
      console.error('❌ Auto checkout failed:', result.error);
      return NextResponse.json({ 
        success: false, 
        message: result.error || "Auto checkout failed" 
      }, { status: 500 });
    }

    // ============================================================
    // STEP 8: Success Response
    // ============================================================
    console.log('✅ Auto checkout successful:', {
      attendanceId: result.attendance?._id,
      workingHours: result.workingHours,
      status: result.attendance?.status
    });

    return NextResponse.json({
      success: true,
      message: result.message,
      data: result.attendance,
      summary: {
        workingHours: result.workingHours,
        overtime: result.overtimeMinutes || 0,
        status: result.attendance?.status || result.finalStatus || 'present',
        checkOutTime: moment(result.attendance?.checkOutTime).format('hh:mm:ss A')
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

// ============================================================
// GET Method - Not Allowed
// ============================================================
export async function GET() {
  return NextResponse.json({ 
    success: false, 
    message: "Use POST method for auto checkout" 
  }, { status: 405 });
}
