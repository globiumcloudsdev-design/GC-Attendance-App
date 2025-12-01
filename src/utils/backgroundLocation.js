// src/utils/backgroundLocation.js
// Background location tracking for automatic checkout
// 
// 🎯 AUTO CHECKOUT LOGIC:
// Auto checkout will ONLY trigger when ALL these conditions are met:
// 1. ✅ User's shift end time has passed
// 2. ✅ User has left the office location (outside radius)
// 3. ✅ User has checked in today
// 4. ✅ User has NOT manually checked out
//
// 🚫 Auto checkout will NOT trigger if:
// - User is still within office radius (even after shift ends)
// - Shift time has not ended yet (even if outside office)
// - User already checked out manually
// - User never checked in
//
// NOTE: This uses LOCAL notifications which work in Expo Go.
// The warning about push notifications can be ignored - we only use local notifications.
// For production, consider building a development build for better background task support.

import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import { Linking, Platform } from 'react-native';
import { AUTO_CHECKOUT_CONFIG } from '../config/autoCheckoutConfig';
import { attendanceService } from '../services/attendanceService';

const LOCATION_TASK_NAME = 'background-location-task';

// Configure notifications for local use only
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Request notification permissions
export const setupNotifications = async () => {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      console.warn('⚠️ Notification permission not granted');
      return false;
    }
    
    console.log('✅ Notification permissions granted');
    
    // Configure notification channel for Android
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('location-alerts', {
        name: 'Location Alerts',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF0000',
        sound: 'default',
      });
    }
    
    return true;
  } catch (error) {
    console.error('❌ Error setting up notifications:', error);
    return false;
  }
};

TaskManager.defineTask(LOCATION_TASK_NAME, async ({ data, error }) => {
  // 🔥 CRON-LIKE TASK: Runs every 2 minutes or 30 meters movement
  const taskStartTime = new Date();
  const taskId = `TASK_${Date.now()}`;
  
  console.log('\n' + '='.repeat(60));
  console.log(`🕐 [${taskId}] AUTO CHECKOUT CRON TASK STARTED`);
  console.log(`⏰ Time: ${taskStartTime.toLocaleString('en-PK', { timeZone: 'Asia/Karachi' })}`);
  console.log('='.repeat(60));
  
  if (error) {
    console.error(`❌ [${taskId}] Background location task error:`, error);
    console.log('='.repeat(60) + '\n');
    return;
  }

  const { locations } = data;
  if (locations && locations.length > 0) {
    const location = locations[0];
    const { latitude, longitude, accuracy, speed } = location.coords;
    
    console.log(`📍 [${taskId}] LOCATION UPDATE RECEIVED:`);
    console.log(`   Latitude:  ${latitude}`);
    console.log(`   Longitude: ${longitude}`);
    console.log(`   Accuracy:  ${accuracy?.toFixed(2)}m`);
    console.log(`   Speed:     ${speed?.toFixed(2)}m/s`);
    console.log(`   Time:      ${new Date().toLocaleTimeString('en-PK')}`);

    try {
      console.log(`\n🔄 [${taskId}] CALLING AUTO CHECKOUT HANDLER...`);
      
      // Use attendanceService to handle the location update
      const result = await attendanceService.handleBackgroundLocationUpdate({
        latitude,
        longitude,
        timestamp: new Date().toISOString()
      });

      console.log(`\n✅ [${taskId}] HANDLER COMPLETED:`);
      console.log(`   Action:  ${result.action}`);
      console.log(`   Success: ${result.success}`);
      if (result.locationCheck) {
        console.log(`   Distance from office: ${result.locationCheck.distance}m`);
        console.log(`   Outside radius: ${result.locationCheck.shouldCheckout ? 'YES' : 'NO'}`);
      }
      if (result.shiftEnded !== undefined) {
        console.log(`   Shift ended: ${result.shiftEnded ? 'YES' : 'NO'}`);
      }
      if (result.attendanceStatus) {
        console.log(`   Checked in: ${result.attendanceStatus.hasCheckedIn ? 'YES' : 'NO'}`);
        console.log(`   Checked out: ${result.attendanceStatus.hasCheckedOut ? 'YES' : 'NO'}`);
      }
      if (result.reasons) {
        console.log(`   Reasons for no action:`, result.reasons);
      }

      // Show notification based on result
      if (result.action === 'auto_checkout_triggered' && result.checkoutResult.success) {
        console.log(`\n🎉 [${taskId}] AUTO CHECKOUT SUCCESSFUL!`);
        console.log(`   API Response: ${result.checkoutResult.message}`);
        
        // Auto checkout successful
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '✅ Auto Checkout Successful',
            body: `Your shift ended and you left the office. Distance: ${result.locationCheck.distance}m. Auto checkout completed!`,
            sound: true,
            priority: 'high',
            ...(Platform.OS === 'android' && { channelId: 'location-alerts' }),
          },
          trigger: null,
        });
      } else if (result.action === 'auto_checkout_triggered' && !result.checkoutResult.success) {
        console.log(`\n❌ [${taskId}] AUTO CHECKOUT FAILED!`);
        console.log(`   Error: ${result.checkoutResult.message}`);
        
        // Auto checkout failed
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '❌ Auto Checkout Failed',
            body: result.checkoutResult.message || 'Could not complete auto checkout. Please check out manually.',
            sound: true,
            priority: 'high',
            ...(Platform.OS === 'android' && { channelId: 'location-alerts' }),
          },
          trigger: null,
        });
      } else if (result.shiftEnded && result.locationCheck?.shouldCheckout && result.attendanceStatus?.hasCheckedIn && !result.attendanceStatus?.hasCheckedOut) {
        console.log(`\n⚠️ [${taskId}] CONDITIONS MET BUT CHECKOUT PENDING`);
        
        // Conditions met but something went wrong
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '⚠️ Please Check Out',
            body: `Your shift has ended and you're outside office (${result.locationCheck.distance}m away). Please check out manually.`,
            sound: true,
            ...(Platform.OS === 'android' && { channelId: 'location-alerts' }),
          },
          trigger: null,
        });
      } else if (!result.shiftEnded && result.locationCheck?.shouldCheckout && result.attendanceStatus?.hasCheckedIn) {
        console.log(`\n📍 [${taskId}] WAITING FOR SHIFT END`);
        console.log(`   User is outside office but shift hasn't ended yet`);
        
        // Outside office but shift not ended
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '📍 Outside Office Location',
            body: `You are ${result.locationCheck.distance}m from office. Auto checkout will trigger after shift ends.`,
            sound: true,
            ...(Platform.OS === 'android' && { channelId: 'location-alerts' }),
          },
          trigger: null,
        });
      } else {
        console.log(`\n✓ [${taskId}] NO ACTION REQUIRED`);
      }
      
      const taskEndTime = new Date();
      const taskDuration = taskEndTime - taskStartTime;
      console.log(`\n⏱️ [${taskId}] Task Duration: ${taskDuration}ms`);
      console.log(`📤 [${taskId}] TASK COMPLETED SUCCESSFULLY`);
      console.log('='.repeat(60) + '\n');

    } catch (handlerError) {
      console.error(`\n❌ [${taskId}] HANDLER ERROR:`, handlerError);
      console.error(`   Error Message: ${handlerError.message}`);
      console.error(`   Stack: ${handlerError.stack}`);
      
      // Error notification
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Location Tracking Error',
          body: 'Failed to process location update',
          sound: true,
          ...(Platform.OS === 'android' && { channelId: 'location-alerts' }),
        },
        trigger: null,
      });
      
      console.log('='.repeat(60) + '\n');
    }
  } else {
    console.log(`⚠️ [${taskId}] No location data received`);
    console.log('='.repeat(60) + '\n');
  }
});

export const startBackgroundLocation = async () => {
  try {
    console.log('🚀 Starting background location tracking...');
    
    // Step 1: Request FOREGROUND permission first
    const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
    if (foregroundStatus !== 'granted') {
      console.log('⚠️ Foreground location permission denied');
      return {
        success: false,
        error: 'FOREGROUND_PERMISSION_DENIED',
        status: foregroundStatus,
        message: 'Location permission required. Please allow location access.',
        userMessage: 'App needs location access to enable auto checkout.'
      };
    }
    console.log('✅ Foreground permission granted');

    // Step 2: Check if we can request background permission
    // ⚠️ EXPO GO LIMITATION: Background permission might not work in Expo Go
    let backgroundStatus = 'denied';
    try {
      const bgResult = await Location.requestBackgroundPermissionsAsync();
      backgroundStatus = bgResult.status;
      
      if (backgroundStatus !== 'granted') {
        console.log('⚠️ Background permission not granted:', backgroundStatus);
        
        // ⚠️ For Expo Go: Fall back to foreground-only mode
        console.log('📱 Running in FOREGROUND-ONLY mode (Expo Go limitation)');
        console.log('💡 For full background support, build a development build');
        
        return {
          success: true, // Still allow foreground tracking
          limitedMode: true,
          error: 'BACKGROUND_PERMISSION_LIMITED',
          status: backgroundStatus,
          message: 'Auto checkout enabled in LIMITED mode. Works only when app is open.',
          userMessage: Platform.OS === 'android' 
            ? 'Background tracking not available in Expo Go. Auto checkout works when app is open.'
            : 'Background tracking requires development build. Auto checkout works when app is open.',
          warning: '⚠️ Full background tracking requires development build',
          canOpenSettings: false
        };
      }
      console.log('✅ Background permission granted!');
    } catch (bgError) {
      console.log('⚠️ Background permission request failed:', bgError.message);
      console.log('📱 Continuing with FOREGROUND-ONLY mode');
      
      // Don't fail - continue with foreground only
      return {
        success: true,
        limitedMode: true,
        error: 'BACKGROUND_NOT_AVAILABLE',
        message: 'Auto checkout enabled in LIMITED mode. Works when app is open.',
        userMessage: 'Background tracking not available. Auto checkout works when app is open.',
        warning: '⚠️ Expo Go limitation - use development build for full background support'
      };
    }

    // Step 3: Start location updates
    try {
      // 🔥 Use config values for location tracking
      const timeInterval = AUTO_CHECKOUT_CONFIG.LOCATION_UPDATE_INTERVAL || 120000;
      const distanceInterval = AUTO_CHECKOUT_CONFIG.LOCATION_UPDATE_DISTANCE || 30;
      
      console.log(`📍 Location tracking config: ${timeInterval/1000}s or ${distanceInterval}m`);
      
      await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
        accuracy: Location.Accuracy.Balanced,
        timeInterval: timeInterval,     // From config (default: 2 minutes)
        distanceInterval: distanceInterval, // From config (default: 30 meters)
        showsBackgroundLocationIndicator: true,
        
        // Foreground service (Android)
        foregroundService: {
          notificationTitle: '🏢 Office Attendance Tracking',
          notificationBody: `Auto checkout enabled (${AUTO_CHECKOUT_CONFIG.CHECKOUT_RADIUS}m radius)`,
          notificationColor: '#4CAF50',
        },
        
        // Battery optimization
        deferredUpdatesInterval: AUTO_CHECKOUT_CONFIG.DEFERRED_UPDATES_INTERVAL || 120000,
        deferredUpdatesDistance: AUTO_CHECKOUT_CONFIG.DEFERRED_UPDATES_DISTANCE || 50,
        pausesUpdatesAutomatically: false,
        activityType: Location.ActivityType.Other,
      });

      console.log('✅ Background location tracking started');
      console.log('📱 Full background mode active - works even when app closed');
      
      return {
        success: true,
        fullMode: true,
        message: 'Auto checkout enabled! Location tracked even when app is closed.'
      };
    } catch (startError) {
      console.log('❌ Failed to start location updates:', startError.message);
      throw startError;
    }

  } catch (error) {
    console.log('❌ Error in startBackgroundLocation:', error.message);
    return {
      success: false,
      error: 'EXCEPTION',
      errorDetails: error.message,
      message: 'Failed to enable auto checkout. Please try again.',
      userMessage: 'Something went wrong while enabling auto checkout.'
    };
  }
};

export const stopBackgroundLocation = async () => {
  try {
    await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
    console.log('🛑 Background location tracking stopped');
    return true;
  } catch (error) {
    console.error('❌ Error stopping background location:', error);
    return false;
  }
};

export const getBackgroundLocationStatus = async () => {
  try {
    const hasStarted = await TaskManager.isTaskRegisteredAsync(LOCATION_TASK_NAME);
    const backgroundPerms = await Location.getBackgroundPermissionsAsync();
    const foregroundPerms = await Location.getForegroundPermissionsAsync();
    
    return {
      isRunning: hasStarted,
      permissions: {
        background: backgroundPerms.granted,
        backgroundStatus: backgroundPerms.status, // 'granted', 'denied', 'undetermined'
        foreground: foregroundPerms.granted,
        foregroundStatus: foregroundPerms.status,
      },
      canAutoCheckout: hasStarted && backgroundPerms.granted,
      taskName: LOCATION_TASK_NAME,
      message: hasStarted && backgroundPerms.granted 
        ? '✅ Auto checkout enabled - works even when app is closed'
        : '❌ Auto checkout disabled - background permission required'
    };
  } catch (error) {
    console.error('❌ Error getting background location status:', error);
    return {
      isRunning: false,
      permissions: { background: false, foreground: false },
      canAutoCheckout: false,
      error: error.message
    };
  }
};

// 🔥 NEW: Check if background permission is properly configured
export const checkBackgroundPermissionSetup = async () => {
  try {
    const foreground = await Location.getForegroundPermissionsAsync();
    const background = await Location.getBackgroundPermissionsAsync();
    
    const setup = {
      foreground: {
        granted: foreground.granted,
        status: foreground.status,
        canAskAgain: foreground.canAskAgain,
      },
      background: {
        granted: background.granted,
        status: background.status,
        canAskAgain: background.canAskAgain,
      },
      isFullyConfigured: foreground.granted && background.granted,
    };

    // User-friendly messages
    if (!foreground.granted) {
      setup.message = '⚠️ Location permission not granted. Please allow location access.';
      setup.action = 'Request foreground permission first';
    } else if (!background.granted) {
      setup.message = '⚠️ Background location not enabled. Auto checkout will only work when app is open.';
      setup.action = 'Please select "Allow all the time" in location settings';
      setup.instruction = Platform.OS === 'android' 
        ? 'Android: Choose "Allow all the time" when prompted'
        : 'iOS: Choose "Always" when prompted';
    } else {
      setup.message = '✅ Fully configured! Auto checkout works even when app is closed.';
      setup.action = 'All set!';
    }

    console.log('📋 Permission Setup Check:', setup);
    return setup;
  } catch (error) {
    console.error('❌ Permission check error:', error);
    return {
      isFullyConfigured: false,
      message: 'Error checking permissions',
      error: error.message
    };
  }
};

// 🔥 NEW: Open app settings for permission
export const openLocationSettings = async () => {
  try {
    if (Platform.OS === 'ios') {
      await Linking.openURL('app-settings:');
    } else {
      await Linking.openSettings();
    }
    return true;
  } catch (error) {
    console.error('❌ Error opening settings:', error);
    return false;
  }
};

// Manual trigger for testing
export const manualLocationCheck = async () => {
  try {
    console.log('\n' + '='.repeat(60));
    console.log('🧪 MANUAL CRON TASK TRIGGER - TESTING MODE');
    console.log('='.repeat(60));
    
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    
    console.log('📍 Manual location check:', location.coords);
    
    const result = await attendanceService.handleBackgroundLocationUpdate({
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      timestamp: new Date().toISOString()
    });
    
    console.log('✅ Manual check result:', result);
    console.log('='.repeat(60) + '\n');
    
    return result;
  } catch (error) {
    console.error('❌ Manual location check error:', error);
    return { success: false, error: error.message };
  }
};

// 🔥 NEW: Get cron task statistics
export const getCronTaskStats = async () => {
  try {
    const isRunning = await TaskManager.isTaskRegisteredAsync(LOCATION_TASK_NAME);
    const status = await getBackgroundLocationStatus();
    
    const stats = {
      taskName: LOCATION_TASK_NAME,
      isActive: isRunning,
      canAutoCheckout: status.canAutoCheckout,
      interval: `${AUTO_CHECKOUT_CONFIG.LOCATION_UPDATE_INTERVAL / 1000} seconds`,
      distanceTrigger: `${AUTO_CHECKOUT_CONFIG.LOCATION_UPDATE_DISTANCE} meters`,
      checkoutRadius: `${AUTO_CHECKOUT_CONFIG.CHECKOUT_RADIUS} meters`,
      permissions: status.permissions,
      lastCheck: new Date().toISOString(),
      nextCheckEstimate: new Date(Date.now() + AUTO_CHECKOUT_CONFIG.LOCATION_UPDATE_INTERVAL).toISOString()
    };
    
    console.log('📊 CRON TASK STATISTICS:');
    console.log(JSON.stringify(stats, null, 2));
    
    return stats;
  } catch (error) {
    console.error('Error getting cron stats:', error);
    return { error: error.message };
  }
};

// 🔥 NEW: Enable verbose logging for debugging
let verboseLogging = true;

export const setVerboseLogging = (enabled) => {
  verboseLogging = enabled;
  console.log(`🔊 Verbose logging ${enabled ? 'ENABLED' : 'DISABLED'}`);
  return verboseLogging;
};

export const isVerboseLoggingEnabled = () => verboseLogging;