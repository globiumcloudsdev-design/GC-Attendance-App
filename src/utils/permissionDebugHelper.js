// src/utils/permissionDebugHelper.js
// Debug helper for testing background location permissions

import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';

export const debugPermissions = async () => {
  console.log('\n========================================');
  console.log('🔍 PERMISSION DEBUG REPORT');
  console.log('========================================\n');

  try {
    // 1. Check Foreground Permission
    const foreground = await Location.getForegroundPermissionsAsync();
    console.log('📱 FOREGROUND PERMISSION:');
    console.log('  - Granted:', foreground.granted ? '✅' : '❌');
    console.log('  - Status:', foreground.status);
    console.log('  - Can Ask Again:', foreground.canAskAgain);
    console.log('');

    // 2. Check Background Permission
    const background = await Location.getBackgroundPermissionsAsync();
    console.log('🌍 BACKGROUND PERMISSION:');
    console.log('  - Granted:', background.granted ? '✅' : '❌');
    console.log('  - Status:', background.status);
    console.log('  - Can Ask Again:', background.canAskAgain);
    console.log('');

    // 3. Check if Background Task is Running
    const taskName = 'background-location-task';
    const isTaskRunning = await TaskManager.isTaskRegisteredAsync(taskName);
    console.log('⚙️ BACKGROUND TASK:');
    console.log('  - Task Name:', taskName);
    console.log('  - Is Running:', isTaskRunning ? '✅' : '❌');
    console.log('');

    // 4. Platform Info
    console.log('📱 PLATFORM INFO:');
    console.log('  - OS:', Platform.OS);
    console.log('  - Version:', Platform.Version);
    console.log('');

    // 5. Summary
    const canAutoCheckout = foreground.granted && background.granted && isTaskRunning;
    console.log('🎯 AUTO CHECKOUT STATUS:');
    console.log('  - Can Auto Checkout:', canAutoCheckout ? '✅ YES' : '❌ NO');
    
    if (!canAutoCheckout) {
      console.log('\n⚠️ ISSUES FOUND:');
      if (!foreground.granted) {
        console.log('  - ❌ Foreground permission not granted');
        console.log('    Action: Request "While using app" permission');
      }
      if (!background.granted) {
        console.log('  - ❌ Background permission not granted');
        console.log('    Action: Request "Allow all the time" permission');
      }
      if (!isTaskRunning) {
        console.log('  - ❌ Background task not running');
        console.log('    Action: Call startBackgroundLocation()');
      }
    }

    console.log('\n========================================\n');

    // Return structured data
    return {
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
      task: {
        name: taskName,
        isRunning: isTaskRunning,
      },
      platform: {
        os: Platform.OS,
        version: Platform.Version,
      },
      canAutoCheckout,
    };
  } catch (error) {
    console.error('❌ Error in permission debug:', error);
    return {
      error: error.message,
      canAutoCheckout: false,
    };
  }
};

// Quick test function
export const quickPermissionTest = async () => {
  console.log('🧪 Quick Permission Test\n');

  const report = await debugPermissions();

  if (report.canAutoCheckout) {
    console.log('✅ ALL GOOD! Auto checkout will work!\n');
  } else {
    console.log('❌ ISSUES DETECTED! Auto checkout will NOT work!\n');
  }

  return report;
};

// Human readable permission guide
export const getPermissionGuide = (report) => {
  if (!report) return 'No report available';

  const messages = [];

  if (!report.foreground?.granted) {
    messages.push({
      issue: 'Foreground Permission Missing',
      solution: Platform.OS === 'android'
        ? 'Select "While using the app" when prompted'
        : 'Select "While Using App" when prompted',
      severity: 'high',
    });
  }

  if (!report.background?.granted) {
    messages.push({
      issue: 'Background Permission Missing',
      solution: Platform.OS === 'android'
        ? 'Go to Settings → Permissions → Location → Select "Allow all the time"'
        : 'Go to Settings → Privacy → Location Services → [App] → Select "Always"',
      severity: 'critical',
    });
  }

  if (!report.task?.isRunning) {
    messages.push({
      issue: 'Background Task Not Running',
      solution: 'Call startBackgroundLocation() after getting permissions',
      severity: 'medium',
    });
  }

  if (messages.length === 0) {
    return [{
      issue: 'None',
      solution: 'Everything is configured correctly!',
      severity: 'none',
    }];
  }

  return messages;
};

// Export all
export default {
  debugPermissions,
  quickPermissionTest,
  getPermissionGuide,
};
