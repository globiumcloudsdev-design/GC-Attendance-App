# 🚀 Integration Example - How to Use Background Permission Helper

## Option 1: Show on Attendance Screen (Recommended)

```javascript
// src/screens/AttendanceScreen.js
import React from 'react';
import { View, ScrollView } from 'react-native';
import BackgroundPermissionHelper from '../components/BackgroundPermissionHelper';

const AttendanceScreen = () => {
  const handlePermissionGranted = () => {
    console.log('✅ Background permission granted!');
    // Optional: Show success message or update UI
  };

  return (
    <ScrollView>
      {/* Your existing attendance UI */}
      
      {/* Add Permission Helper */}
      <BackgroundPermissionHelper 
        onPermissionGranted={handlePermissionGranted}
      />
      
      {/* Rest of your UI */}
    </ScrollView>
  );
};

export default AttendanceScreen;
```

---

## Option 2: Show After Check In

```javascript
// src/screens/AttendanceScreen.js
import React, { useState } from 'react';
import { View, Button, Modal } from 'react-native';
import BackgroundPermissionHelper from '../components/BackgroundPermissionHelper';

const AttendanceScreen = () => {
  const [showPermissionHelper, setShowPermissionHelper] = useState(false);

  const handleCheckIn = async () => {
    // Your check in logic
    await attendanceService.checkIn(checkInData);
    
    // Show permission helper after successful check in
    setShowPermissionHelper(true);
  };

  return (
    <View>
      <Button title="Check In" onPress={handleCheckIn} />
      
      {/* Modal with Permission Helper */}
      <Modal
        visible={showPermissionHelper}
        transparent={true}
        animationType="slide"
      >
        <View style={{ flex: 1, justifyContent: 'center', padding: 20, backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <BackgroundPermissionHelper 
            onPermissionGranted={() => {
              setShowPermissionHelper(false);
            }}
          />
          
          <Button 
            title="Maybe Later" 
            onPress={() => setShowPermissionHelper(false)}
          />
        </View>
      </Modal>
    </View>
  );
};
```

---

## Option 3: Settings Screen Integration

```javascript
// src/screens/SettingsScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import { 
  getBackgroundLocationStatus,
  startBackgroundLocation,
  stopBackgroundLocation 
} from '../utils/backgroundLocation';

const SettingsScreen = () => {
  const [autoCheckoutEnabled, setAutoCheckoutEnabled] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState(null);

  useEffect(() => {
    checkStatus();
  }, []);

  const checkStatus = async () => {
    const status = await getBackgroundLocationStatus();
    setAutoCheckoutEnabled(status.canAutoCheckout);
    setPermissionStatus(status);
  };

  const toggleAutoCheckout = async (value) => {
    if (value) {
      // Enable
      const result = await startBackgroundLocation();
      if (result.success) {
        setAutoCheckoutEnabled(true);
        Alert.alert('Success', result.message);
      } else {
        Alert.alert('Permission Required', result.message);
      }
    } else {
      // Disable
      await stopBackgroundLocation();
      setAutoCheckoutEnabled(false);
    }
    
    await checkStatus();
  };

  return (
    <View style={styles.container}>
      <View style={styles.settingRow}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>Auto Checkout</Text>
          <Text style={styles.settingDescription}>
            Automatically checkout when you leave office after shift ends
          </Text>
          {permissionStatus && (
            <Text style={[
              styles.statusText,
              { color: permissionStatus.canAutoCheckout ? '#4CAF50' : '#FF9800' }
            ]}>
              {permissionStatus.message}
            </Text>
          )}
        </View>
        <Switch
          value={autoCheckoutEnabled}
          onValueChange={toggleAutoCheckout}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#FFF',
    borderRadius: 8,
    marginBottom: 12,
  },
  settingInfo: {
    flex: 1,
    marginRight: 12,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 4,
  },
});

export default SettingsScreen;
```

---

## Option 4: Simple Function Calls

```javascript
// Anywhere in your app

// 1. Check permission setup
import { checkBackgroundPermissionSetup } from '../utils/backgroundLocation';

const setup = await checkBackgroundPermissionSetup();
if (!setup.isFullyConfigured) {
  console.log('⚠️', setup.message);
  console.log('Action:', setup.action);
}

// 2. Enable background location
import { startBackgroundLocation } from '../utils/backgroundLocation';

const result = await startBackgroundLocation();
if (result.success) {
  console.log('✅ Enabled:', result.message);
} else {
  console.log('❌ Failed:', result.message);
}

// 3. Check current status
import { getBackgroundLocationStatus } from '../utils/backgroundLocation';

const status = await getBackgroundLocationStatus();
console.log('Running?', status.isRunning);
console.log('Can auto checkout?', status.canAutoCheckout);
console.log('Message:', status.message);

// 4. Open settings if needed
import { openLocationSettings } from '../utils/backgroundLocation';

await openLocationSettings();
```

---

## Complete Flow Example

```javascript
// src/screens/AttendanceScreen.js
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  Alert,
  StyleSheet 
} from 'react-native';
import { attendanceService } from '../services/attendanceService';
import { 
  startBackgroundLocation,
  stopBackgroundLocation,
  getBackgroundLocationStatus,
  checkBackgroundPermissionSetup,
  openLocationSettings
} from '../utils/backgroundLocation';
import BackgroundPermissionHelper from '../components/BackgroundPermissionHelper';

const AttendanceScreen = () => {
  const [todayStatus, setTodayStatus] = useState(null);
  const [backgroundStatus, setBackgroundStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    // Load today's attendance
    const status = await attendanceService.getTodayStatus();
    setTodayStatus(status);

    // Check background tracking status
    const bgStatus = await getBackgroundLocationStatus();
    setBackgroundStatus(bgStatus);
  };

  const handleCheckIn = async () => {
    try {
      setLoading(true);
      
      // Perform check in
      await attendanceService.checkIn({
        // your check in data
      });

      // After successful check in, enable background tracking
      const result = await startBackgroundLocation();
      
      if (result.success) {
        Alert.alert('Success!', 'Checked in successfully. Auto checkout enabled!');
      } else {
        // Show permission helper if failed
        Alert.alert(
          'Check In Successful',
          'Would you like to enable auto checkout? This requires background location permission.',
          [
            { text: 'Not Now', style: 'cancel' },
            { 
              text: 'Enable',
              onPress: async () => {
                const setup = await checkBackgroundPermissionSetup();
                if (!setup.isFullyConfigured) {
                  Alert.alert(
                    'Permission Required',
                    setup.message + '\n\n' + setup.instruction,
                    [
                      { text: 'Cancel', style: 'cancel' },
                      { 
                        text: 'Open Settings',
                        onPress: () => openLocationSettings()
                      }
                    ]
                  );
                }
              }
            }
          ]
        );
      }

      await loadData();
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async () => {
    try {
      setLoading(true);
      
      // Perform check out
      await attendanceService.checkOut({
        // your check out data
      });

      // Stop background tracking after checkout
      await stopBackgroundLocation();

      Alert.alert('Success!', 'Checked out successfully.');
      await loadData();
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Background Permission Status */}
      <BackgroundPermissionHelper 
        onPermissionGranted={() => {
          console.log('✅ Permission granted!');
          loadData();
        }}
      />

      {/* Check In/Out Buttons */}
      {!todayStatus?.checkInTime ? (
        <TouchableOpacity 
          style={styles.checkInButton}
          onPress={handleCheckIn}
          disabled={loading}
        >
          <Text style={styles.buttonText}>Check In</Text>
        </TouchableOpacity>
      ) : !todayStatus?.checkOutTime ? (
        <TouchableOpacity 
          style={styles.checkOutButton}
          onPress={handleCheckOut}
          disabled={loading}
        >
          <Text style={styles.buttonText}>Check Out</Text>
        </TouchableOpacity>
      ) : (
        <Text style={styles.completedText}>✅ Attendance Completed</Text>
      )}

      {/* Background Status Info */}
      {backgroundStatus && (
        <View style={styles.statusBox}>
          <Text style={styles.statusLabel}>Background Tracking:</Text>
          <Text style={[
            styles.statusValue,
            { color: backgroundStatus.canAutoCheckout ? '#4CAF50' : '#FF9800' }
          ]}>
            {backgroundStatus.message}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  checkInButton: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 8,
    marginVertical: 8,
  },
  checkOutButton: {
    backgroundColor: '#F44336',
    padding: 16,
    borderRadius: 8,
    marginVertical: 8,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  completedText: {
    fontSize: 16,
    color: '#4CAF50',
    textAlign: 'center',
    padding: 16,
  },
  statusBox: {
    backgroundColor: '#F5F5F5',
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  statusLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  statusValue: {
    fontSize: 13,
    fontWeight: '500',
  },
});

export default AttendanceScreen;
```

---

## Testing the Integration

### 1. Test Permission Flow
```javascript
// In your app
import { checkBackgroundPermissionSetup, startBackgroundLocation } from '../utils/backgroundLocation';

// Check current setup
const setup = await checkBackgroundPermissionSetup();
console.log('Setup:', setup);

// Try to enable
const result = await startBackgroundLocation();
console.log('Result:', result);
```

### 2. Test Background Tracking
```javascript
// After enabling, close the app
// Wait for 2-3 minutes
// Move location (walk/drive)
// Check console logs or notifications
```

### 3. Test Auto Checkout
```javascript
// 1. Check in
// 2. Close app
// 3. Wait for shift end time
// 4. Leave office location
// 5. Should receive auto checkout notification!
```

---

## Quick Summary

**To integrate background permission helper:**

1. ✅ Import the component
2. ✅ Add to your UI (Attendance/Settings screen)
3. ✅ Handle permission granted callback
4. ✅ Test the flow

**User will see:**
- Current permission status
- Action buttons (Enable/Settings)
- Clear instructions
- Success/Warning messages

**Perfect! 🚀**
