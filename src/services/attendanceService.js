// services/attendanceService.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AUTO_CHECKOUT_CONFIG } from '../config/autoCheckoutConfig';
import api from '../lib/api';

export const attendanceService = {
  // Check in
  async checkIn(checkInData) {
    try {
      // console.log('📍 Check-in attempt:', checkInData);
      
      const response = await api.post('/attendance/checkin', checkInData);
      // console.log('✅ Check-in successful:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Check-in error:', error.response?.data || error.message);
      throw error;
    }
  },

  // Check out
  async checkOut(checkOutData) {
    try {
      // console.log('🚪 Check-out attempt:', checkOutData);
      
      const response = await api.post('/attendance/checkout', checkOutData);
      // console.log('✅ Check-out successful:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Check-out error:', error.response?.data || error.message);
      throw error;
    }
  },

  // Get today's status - IMPROVED VERSION
  async getTodayStatus() {
    try {
      // console.log('📅 Fetching today status...');
      
      // Method 1: Try direct today endpoint first
      try {
        const todayResponse = await api.get('/attendance/today');
        if (todayResponse.data.success && todayResponse.data.data) {
          // console.log('✅ Today status from direct endpoint:', todayResponse.data.data);
          return todayResponse.data.data;
        }
      } catch (todayError) {
        console.log('⚠️ Direct today endpoint failed, trying fallback...');
      }
      
      // Method 2: Fallback to manual filtering
      const response = await api.get('/attendance/my?limit=100');
      // console.log('📋 Today status response:', response.data);
      
      if (response.data.success && response.data.data) {
        const today = new Date();
        const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const todayEnd = new Date(todayStart);
        todayEnd.setDate(todayEnd.getDate() + 1);
        
        const todayRecord = response.data.data.find(record => {
          if (!record.checkInTime) return false;
          const recordDate = new Date(record.checkInTime);
          return recordDate >= todayStart && recordDate < todayEnd;
        });
        
        // console.log('🔍 Today search result:', {
        //   totalRecords: response.data.data.length,
        //   foundToday: !!todayRecord,
        //   todayStart: todayStart.toISOString(),
        //   todayEnd: todayEnd.toISOString()
        // });
        
        return todayRecord || null;
      }
      
      console.log('❌ No records found at all');
      return null;
    } catch (error) {
      console.error('❌ Today status error:', error.response?.data || error.message);
      throw error;
    }
  },

  // Get attendance history with pagination
  async getAttendanceHistory(limit = 50, page = 1) {
    try {
      // console.log('📜 Fetching attendance history...', { limit, page });
      
      const response = await api.get(`/attendance/my?limit=${limit}&page=${page}`);
      
      // console.log('✅ History received:', {
      //   records: response.data.data?.length || 0,
      //   success: response.data.success
      // });
      
      return {
        records: response.data.data || [],
        success: response.data.success,
        total: response.data.data?.length || 0
      };
    } catch (error) {
      console.error('❌ History error:', error.response?.data || error.message);
      return {
        records: [],
        success: false,
        error: error.message
      };
    }
  },

  
  // Get monthly summary
  async getMonthlySummary(month = null, year = null) {
    try {
      const currentDate = new Date();
      const currentMonth = month || currentDate.getMonth() + 1;
      const currentYear = year || currentDate.getFullYear();
      
      // console.log('📊 Fetching monthly summary...', { month: currentMonth, year: currentYear });
      
      const response = await api.get(`/attendance/my?month=${currentMonth}&year=${currentYear}`);
      
      if (response.data.success) {
        // console.log('✅ Monthly summary received:', response.data.data);
        return response.data.data;
      }
      
      // Fallback summary if API returns different structure
      return {
        month: currentMonth,
        year: currentYear,
        present: 0,
        completed: 0,
        late: 0,
        overtime: 0,
        absent: 0,
        totalDays: new Date(currentYear, currentMonth, 0).getDate(),
        records: []
      };
    } catch (error) {
      console.error('❌ Monthly summary error:', error.response?.data || error.message);
      
      // Return empty summary on error
      const currentDate = new Date();
      return {
        month: currentDate.getMonth() + 1,
        year: currentDate.getFullYear(),
        present: 0,
        completed: 0,
        late: 0,
        overtime: 0,
        absent: 0,
        totalDays: new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate(),
        records: []
      };
    }
  },

  // Get attendance by date range
  async getAttendanceByDateRange(startDate, endDate) {
    try {
      // console.log('📅 Fetching attendance by date range...', { startDate, endDate });
      
      const response = await api.get(
        `/attendance/my?start=${startDate.toISOString()}&end=${endDate.toISOString()}`
      );
      
      // console.log('✅ Date range data received:', response.data.data?.length || 0);
      return response.data.data || [];
    } catch (error) {
      console.error('❌ Date range error:', error.response?.data || error.message);
      return [];
    }
  },

  // Get current month attendance
  async getCurrentMonthAttendance() {
    try {
      const currentDate = new Date();
      const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
      
      return await this.getAttendanceByDateRange(firstDay, lastDay);
    } catch (error) {
      console.error('❌ Current month error:', error);
      return [];
    }
  },

  // Get attendance statistics
  async getAttendanceStats() {
    try {
      // console.log('📈 Fetching attendance statistics...');
      
      const currentMonth = await this.getCurrentMonthAttendance();
      const todayStatus = await this.getTodayStatus();
      
      const stats = {
        today: todayStatus,
        currentMonth: {
          totalDays: new Date().getDate(),
          present: currentMonth.filter(record => record.checkInTime).length,
          completed: currentMonth.filter(record => record.checkOutTime).length,
          late: currentMonth.filter(record => record.isLate).length,
          overtime: currentMonth.filter(record => record.isOvertime).length,
        },
        overall: {
          totalRecords: currentMonth.length,
          completionRate: currentMonth.length > 0 ? 
            (currentMonth.filter(record => record.checkOutTime).length / currentMonth.length * 100).toFixed(1) : 0
        }
      };
      
      // console.log('✅ Stats calculated:', stats);
      return stats;
    } catch (error) {
      console.error('❌ Stats calculation error:', error);
      return {
        today: null,
        currentMonth: {
          totalDays: new Date().getDate(),
          present: 0,
          completed: 0,
          late: 0,
          overtime: 0,
        },
        overall: {
          totalRecords: 0,
          completionRate: 0
        }
      };
    }
  },

  // Debug function to check all records
  async debugAttendance() {
    try {
      // console.log('🐛 Debugging attendance...');
      
      const response = await api.get('/attendance/my?limit=200');
      const currentDate = new Date();
      const todayStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
      const todayEnd = new Date(todayStart);
      todayEnd.setDate(todayEnd.getDate() + 1);
      
      const debugInfo = {
        totalRecords: response.data.data?.length || 0,
        todayStart: todayStart.toISOString(),
        todayEnd: todayEnd.toISOString(),
        serverTime: new Date().toISOString(),
        records: response.data.data?.map(record => ({
          id: record._id,
          checkInTime: record.checkInTime,
          checkOutTime: record.checkOutTime,
          date: record.checkInTime ? new Date(record.checkInTime).toISOString() : null,
          isToday: record.checkInTime ? 
            (new Date(record.checkInTime) >= todayStart && new Date(record.checkInTime) < todayEnd) : false
        })) || []
      };
      
      // console.log('🐛 Debug info:', debugInfo);
      return debugInfo;
    } catch (error) {
      console.error('❌ Debug error:', error);
      throw error;
    }
  },
    // 🔥 NEW: Auto Checkout via Background Location
  async autoCheckoutOnLocationExit(locationData) {
    try {
      console.log('📍 Auto Checkout - Location Exit Detected:', locationData);
      
      const response = await api.post('/attendance/frontend-auto-checkout', {
        latitude: locationData.latitude,
        longitude: locationData.longitude,
        reason: 'Auto checkout: Left office location',
        location: 'Auto-detected location exit'
      });
      
      console.log('✅ Auto checkout successful:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Auto checkout error:', error.response?.data || error.message);
      
      // Don't throw error for background tasks, just log it
      return {
        success: false,
        message: error.response?.data?.message || error.message
      };
    }
  },

  // 🔥 NEW: Check if user is within office radius
  async checkLocationWithinOffice(currentLocation, officeLocation, radius) {
    try {
      const distance = this.calculateDistance(
        currentLocation.latitude,
        currentLocation.longitude,
        officeLocation.latitude,
        officeLocation.longitude
      );
      
      const isWithinRadius = distance <= radius;
      
      console.log('📍 Location Check:', {
        currentLocation,
        officeLocation,
        radius,
        distance: distance.toFixed(2),
        isWithinRadius
      });
      
      return {
        isWithinRadius,
        distance: parseFloat(distance.toFixed(2)),
        shouldCheckout: !isWithinRadius
      };
    } catch (error) {
      console.error('❌ Location check error:', error);
      return {
        isWithinRadius: false,
        distance: 0,
        shouldCheckout: false,
        error: error.message
      };
    }
  },

  // 🔥 NEW: Calculate distance between two coordinates (Haversine formula)
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distanceKm = R * c;
    const distanceMeters = distanceKm * 1000;
    
    return distanceMeters;
  },

  deg2rad(deg) {
    return deg * (Math.PI/180);
  },

  // 🔥 NEW: Get today's attendance for background check
  async getTodaysAttendanceForBackground() {
    try {
      // Simple call to check if user has checked in today
      const todayStatus = await this.getTodayStatus();
      
      return {
        hasCheckedIn: !!todayStatus?.checkInTime,
        hasCheckedOut: !!todayStatus?.checkOutTime,
        attendanceId: todayStatus?._id,
        checkInTime: todayStatus?.checkInTime,
        status: todayStatus?.status
      };
    } catch (error) {
      console.error('❌ Background attendance check error:', error);
      return {
        hasCheckedIn: false,
        hasCheckedOut: false,
        attendanceId: null,
        error: error.message
      };
    }
  },

  // 🔥 NEW: Check if shift has ended
  async isShiftEnded() {
    try {
      // Get user data from storage to check shift timing
      // Try both 'userData' and 'agentData' for compatibility
      let userDataString = await AsyncStorage.getItem('userData');
      if (!userDataString) {
        userDataString = await AsyncStorage.getItem('agentData');
      }
      
      if (!userDataString) {
        console.log('⚠️ No user data found in storage');
        return false;
      }

      const userData = JSON.parse(userDataString);
      const shiftEndTime = userData?.shift?.endTime;

      if (!shiftEndTime) {
        console.log('⚠️ No shift end time found');
        return false;
      }

      // Parse shift end time (format: "HH:MM" e.g., "18:00")
      const [endHour, endMinute] = shiftEndTime.split(':').map(Number);
      
      // Get current time
      const now = new Date();
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();

      // Create comparable time values (in minutes from midnight)
      const shiftEndInMinutes = (endHour * 60) + endMinute;
      const currentTimeInMinutes = (currentHour * 60) + currentMinute;

      const hasShiftEnded = currentTimeInMinutes >= shiftEndInMinutes;

      console.log('⏰ Shift Time Check:', {
        shiftEndTime,
        currentTime: `${currentHour}:${currentMinute}`,
        shiftEndInMinutes,
        currentTimeInMinutes,
        hasShiftEnded
      });

      return hasShiftEnded;
    } catch (error) {
      console.error('❌ Error checking shift end time:', error);
      return false;
    }
  },

  // 🔥 NEW: Comprehensive background location handler
  async handleBackgroundLocationUpdate(locationData) {
    try {
      console.log('\n' + '═'.repeat(70));
      console.log('🔄 BACKGROUND LOCATION UPDATE HANDLER STARTED');
      console.log('═'.repeat(70));
      console.log('📍 Location Data:', {
        latitude: locationData.latitude,
        longitude: locationData.longitude,
        timestamp: locationData.timestamp
      });
      
      // Step 1: Get office location and radius from storage
      console.log('\n📋 STEP 1: Getting Office Configuration...');
      const officeLocation = await this.getOfficeLocationFromStorage();
      const checkRadius = await this.getCheckRadiusFromStorage();
      
      console.log('   Office Location:', officeLocation);
      console.log('   Checkout Radius:', checkRadius, 'meters');
      
      if (!officeLocation) {
        console.log('❌ ERROR: No office location set');
        console.log('═'.repeat(70) + '\n');
        return { success: false, message: 'No office location configured' };
      }

      // Step 2: Check if within radius
      console.log('\n📋 STEP 2: Checking Distance from Office...');
      const locationCheck = await this.checkLocationWithinOffice(
        locationData, 
        officeLocation, 
        checkRadius
      );
      console.log('   Distance:', locationCheck.distance, 'meters');
      console.log('   Should Checkout:', locationCheck.shouldCheckout ? '✅ YES (OUTSIDE)' : '❌ NO (INSIDE)');

      // Step 3: Get today's attendance status
      console.log('\n📋 STEP 3: Checking Today\'s Attendance...');
      const attendanceStatus = await this.getTodaysAttendanceForBackground();
      console.log('   Has Checked In:', attendanceStatus.hasCheckedIn ? '✅ YES' : '❌ NO');
      console.log('   Has Checked Out:', attendanceStatus.hasCheckedOut ? '✅ YES' : '❌ NO');
      if (attendanceStatus.checkInTime) {
        console.log('   Check-in Time:', new Date(attendanceStatus.checkInTime).toLocaleTimeString('en-PK'));
      }

      // Step 4: Check if shift has ended
      console.log('\n📋 STEP 4: Checking Shift Status...');
      const shiftEnded = await this.isShiftEnded();
      console.log('   Shift Ended:', shiftEnded ? '✅ YES' : '❌ NO');

      // Summary
      console.log('\n' + '─'.repeat(70));
      console.log('📊 CONDITION SUMMARY:');
      console.log('─'.repeat(70));
      console.log('   1️⃣ Shift Ended:        ', shiftEnded ? '✅ YES' : '❌ NO');
      console.log('   2️⃣ Outside Office:     ', locationCheck.shouldCheckout ? '✅ YES' : '❌ NO');
      console.log('   3️⃣ Has Checked In:     ', attendanceStatus.hasCheckedIn ? '✅ YES' : '❌ NO');
      console.log('   4️⃣ NOT Checked Out:    ', !attendanceStatus.hasCheckedOut ? '✅ YES' : '❌ NO');
      console.log('─'.repeat(70));
      
      const allConditionsMet = shiftEnded && 
                               locationCheck.shouldCheckout && 
                               attendanceStatus.hasCheckedIn && 
                               !attendanceStatus.hasCheckedOut;
      
      console.log('\n🎯 ALL CONDITIONS MET:', allConditionsMet ? '✅ YES - WILL AUTO CHECKOUT' : '❌ NO - WILL NOT AUTO CHECKOUT');
      console.log('═'.repeat(70));

      
      // Step 5: Auto checkout conditions (ALL must be true)
      // ✅ Shift ka time end ho gaya ho
      // ✅ User office location se bahar nikla ho
      // ✅ User ne check in kiya ho
      // ✅ User ne manual check out NA kiya ho
      if (allConditionsMet) {
        
        console.log('\n🚨🚨🚨 TRIGGERING AUTO CHECKOUT 🚨🚨🚨');
        console.log('All conditions satisfied:');
        console.log('   ✅ Shift ended');
        console.log('   ✅ User left office (distance:', locationCheck.distance, 'm)');
        console.log('   ✅ User has checked in');
        console.log('   ✅ User has NOT checked out manually');
        console.log('\n📞 Calling Auto Checkout API...');
        
        // Perform auto checkout
        const checkoutResult = await this.autoCheckoutOnLocationExit(locationData);
        
        console.log('\n✅ AUTO CHECKOUT COMPLETED!');
        console.log('   Result:', checkoutResult);
        console.log('═'.repeat(70) + '\n');
        
        return {
          success: true,
          action: 'auto_checkout_triggered',
          checkoutResult,
          locationCheck,
          attendanceStatus,
          shiftEnded,
          reason: 'Shift ended and user left office location'
        };
      } else {
        // Log why auto checkout was NOT triggered
        console.log('\n⚠️ AUTO CHECKOUT NOT TRIGGERED');
        console.log('Missing conditions:');
        
        const reasons = [];
        if (!shiftEnded) {
          reasons.push('Shift has not ended yet');
          console.log('   ❌ Shift has not ended yet');
        }
        if (!locationCheck.shouldCheckout) {
          reasons.push('User is still within office radius');
          console.log('   ❌ User is still within office radius (', locationCheck.distance, 'm <', checkRadius, 'm)');
        }
        if (!attendanceStatus.hasCheckedIn) {
          reasons.push('User has not checked in today');
          console.log('   ❌ User has not checked in today');
        }
        if (attendanceStatus.hasCheckedOut) {
          reasons.push('User already checked out manually');
          console.log('   ❌ User already checked out manually');
        }

        console.log('\n💡 Will check again on next location update...');
        console.log('═'.repeat(70) + '\n');
        
        return {
          success: true,
          action: 'no_action_required',
          locationCheck,
          attendanceStatus,
          shiftEnded,
          reasons
        };
      }
      
    } catch (error) {
      console.error('\n❌❌❌ BACKGROUND LOCATION HANDLER ERROR ❌❌❌');
      console.error('Error:', error.message);
      console.error('Stack:', error.stack);
      console.log('═'.repeat(70) + '\n');
      return {
        success: false,
        action: 'error',
        error: error.message
      };
    }
  },

  // Helper: Get office location from storage
  async getOfficeLocationFromStorage() {
    try {
      const officeLocation = await AsyncStorage.getItem('officeLocation');
      return officeLocation ? JSON.parse(officeLocation) : null;
    } catch (error) {
      console.error('Error getting office location:', error);
      return null;
    }
  },

  // Helper: Get check radius from storage
  async getCheckRadiusFromStorage() {
    try {
      // Priority 1: Try to get from AsyncStorage (user set custom radius)
      const storedRadius = await AsyncStorage.getItem('checkRadius');
      if (storedRadius) {
        const radius = JSON.parse(storedRadius);
        console.log(`📏 Using custom checkout radius: ${radius} meters`);
        return radius;
      }
      
      // Priority 2: Use config file default
      const configRadius = AUTO_CHECKOUT_CONFIG.CHECKOUT_RADIUS;
      console.log(`📏 Using default checkout radius from config: ${configRadius} meters`);
      return configRadius;
      
    } catch (error) {
      console.error('Error getting check radius:', error);
      // Fallback: 1 meter (most accurate)
      console.log('📏 Using fallback radius: 1 meter');
      return 1;
    }
  },

  // 🔧 Helper: Set custom checkout radius
  async setCheckRadiusInStorage(radiusInMeters) {
    try {
      if (!radiusInMeters || radiusInMeters <= 0) {
        console.error('❌ Invalid radius value:', radiusInMeters);
        return false;
      }
      
      await AsyncStorage.setItem('checkRadius', JSON.stringify(radiusInMeters));
      console.log(`✅ Checkout radius set to ${radiusInMeters} meters`);
      return true;
    } catch (error) {
      console.error('❌ Error setting check radius:', error);
      return false;
    }
  },

  // 🔧 Helper: Get current checkout radius (for UI display)
  async getCurrentCheckoutRadius() {
    try {
      const radius = await this.getCheckRadiusFromStorage();
      return radius; // Just return the number
    } catch (error) {
      console.error('Error getting current radius:', error);
      return 1; // Fallback
    }
  },

  // 📅 Get agent's first attendance date (for filter date range)
  async getFirstAttendanceDate() {
    try {
      console.log('📅 Fetching first attendance date...');
      
      // Fetch all attendance records sorted by date (oldest first)
      const response = await api.get('/attendance/my?limit=1000&sort=checkInTime');
      
      if (response.data.success && response.data.data && response.data.data.length > 0) {
        // Find the first valid record with checkInTime
        const firstRecord = response.data.data.find(record => record.checkInTime);
        
        if (firstRecord) {
          const firstDate = new Date(firstRecord.checkInTime);
          console.log('✅ First attendance date:', firstDate.toLocaleDateString());
          
          return {
            year: firstDate.getFullYear(),
            month: firstDate.getMonth() + 1, // JavaScript months are 0-indexed
            date: firstDate
          };
        }
      }
      
      // If no attendance found, return current date
      const now = new Date();
      console.log('⚠️ No attendance records found, using current date');
      return {
        year: now.getFullYear(),
        month: now.getMonth() + 1,
        date: now
      };
    } catch (error) {
      console.error('❌ Error fetching first attendance date:', error);
      // Return current date on error
      const now = new Date();
      return {
        year: now.getFullYear(),
        month: now.getMonth() + 1,
        date: now
      };
    }
  },
};




