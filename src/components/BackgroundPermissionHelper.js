// src/components/BackgroundPermissionHelper.js
// Helper component to guide users for background permission setup

import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  checkBackgroundPermissionSetup,
  openLocationSettings,
  startBackgroundLocation
} from '../utils/backgroundLocation';

const BackgroundPermissionHelper = ({ onPermissionGranted }) => {
  const [permissionStatus, setPermissionStatus] = useState(null);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    checkPermissions();
  }, []);

  const checkPermissions = async () => {
    setIsChecking(true);
    const status = await checkBackgroundPermissionSetup();
    setPermissionStatus(status);
    setIsChecking(false);

    if (status.isFullyConfigured && onPermissionGranted) {
      onPermissionGranted();
    }
  };

  const handleEnableBackgroundLocation = async () => {
    Alert.alert(
      '📍 Enable Auto Checkout',
      'Auto checkout requires location permission "Allow all the time". This allows the app to track your location even when closed.\n\n' +
      'When prompted:\n' +
      '✓ Select "Allow all the time" (Android)\n' +
      '✓ Select "Always" (iOS)',
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Continue',
          onPress: async () => {
            try {
              const result = await startBackgroundLocation();
              
              if (result.success) {
                Alert.alert('✅ Success!', result.message);
                await checkPermissions();
              } else {
                // Permission denied handling
                if (result.error === 'BACKGROUND_PERMISSION_DENIED') {
                  Alert.alert(
                    '⚠️ Background Permission Required',
                    result.userMessage + '\n\nWould you like to open settings to change permission?',
                    [
                      { text: 'Later', style: 'cancel' },
                      { 
                        text: 'Open Settings',
                        onPress: () => openLocationSettings()
                      }
                    ]
                  );
                } else if (result.error === 'FOREGROUND_PERMISSION_DENIED') {
                  Alert.alert(
                    '⚠️ Location Permission Required',
                    result.userMessage,
                    [
                      { text: 'OK' }
                    ]
                  );
                } else {
                  Alert.alert(
                    '❌ Error',
                    result.userMessage || result.message,
                    [
                      { text: 'OK' }
                    ]
                  );
                }
                await checkPermissions();
              }
            } catch (error) {
              console.log('Error enabling background location:', error);
              Alert.alert(
                '❌ Error',
                'Failed to enable auto checkout. Please try again.',
                [{ text: 'OK' }]
              );
            }
          }
        }
      ]
    );
  };

  const handleOpenSettings = async () => {
    Alert.alert(
      'Change Location Permission',
      'Please select "Allow all the time" or "Always" in location settings.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Open Settings',
          onPress: async () => {
            await openLocationSettings();
            // Re-check after 3 seconds (user might come back)
            setTimeout(checkPermissions, 3000);
          }
        }
      ]
    );
  };

  if (isChecking) {
    return (
      <View style={styles.container}>
        <Text style={styles.checkingText}>Checking permissions...</Text>
      </View>
    );
  }

  if (!permissionStatus) {
    return null;
  }

  // Fully configured - show success
  if (permissionStatus.isFullyConfigured) {
    return (
      <View style={[styles.container, styles.successContainer]}>
        <Text style={styles.successIcon}>✅</Text>
        <Text style={styles.successTitle}>Auto Checkout Enabled</Text>
        <Text style={styles.successMessage}>
          Location tracking active - works even when app is closed
        </Text>
      </View>
    );
  }

  // Not configured - show setup options
  return (
    <View style={[styles.container, styles.warningContainer]}>
      <Text style={styles.warningIcon}>⚠️</Text>
      <Text style={styles.warningTitle}>Auto Checkout Disabled</Text>
      <Text style={styles.warningMessage}>{permissionStatus.message}</Text>
      
      {permissionStatus.instruction && (
        <View style={styles.instructionBox}>
          <Text style={styles.instructionText}>
            {permissionStatus.instruction}
          </Text>
        </View>
      )}

      {!permissionStatus.foreground?.granted ? (
        <TouchableOpacity 
          style={styles.primaryButton}
          onPress={handleEnableBackgroundLocation}
        >
          <Text style={styles.primaryButtonText}>
            Enable Auto Checkout
          </Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity 
          style={styles.primaryButton}
          onPress={handleOpenSettings}
        >
          <Text style={styles.primaryButtonText}>
            Open Settings
          </Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity 
        style={styles.secondaryButton}
        onPress={checkPermissions}
      >
        <Text style={styles.secondaryButtonText}>
          Refresh Status
        </Text>
      </TouchableOpacity>

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          💡 Without background permission, you'll need to manually check out before leaving office.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 12,
    marginVertical: 8,
  },
  successContainer: {
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  warningContainer: {
    backgroundColor: '#FFF3E0',
    borderWidth: 1,
    borderColor: '#FF9800',
  },
  checkingText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  successIcon: {
    fontSize: 32,
    textAlign: 'center',
    marginBottom: 8,
  },
  successTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
    textAlign: 'center',
    marginBottom: 4,
  },
  successMessage: {
    fontSize: 13,
    color: '#388E3C',
    textAlign: 'center',
  },
  warningIcon: {
    fontSize: 32,
    textAlign: 'center',
    marginBottom: 8,
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#E65100',
    textAlign: 'center',
    marginBottom: 4,
  },
  warningMessage: {
    fontSize: 13,
    color: '#F57C00',
    textAlign: 'center',
    marginBottom: 12,
  },
  instructionBox: {
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  instructionText: {
    fontSize: 12,
    color: '#1976D2',
    fontWeight: '500',
  },
  primaryButton: {
    backgroundColor: '#2196F3',
    padding: 14,
    borderRadius: 8,
    marginBottom: 8,
  },
  primaryButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  secondaryButton: {
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2196F3',
    marginBottom: 12,
  },
  secondaryButtonText: {
    color: '#2196F3',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  infoBox: {
    backgroundColor: '#E3F2FD',
    padding: 10,
    borderRadius: 8,
  },
  infoText: {
    fontSize: 11,
    color: '#1565C0',
    textAlign: 'center',
  },
});

export default BackgroundPermissionHelper;
