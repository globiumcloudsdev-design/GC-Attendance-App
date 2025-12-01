// src/components/AutoCheckoutDebugger.js
// 🧪 DEBUG COMPONENT - Testing Auto Checkout
// Yeh component testing ke liye hai - production mein hata dena!

import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { attendanceService } from '../services/attendanceService';
import {
    getBackgroundLocationStatus,
    getCronTaskStats,
    manualLocationCheck,
    startBackgroundLocation,
    stopBackgroundLocation
} from '../utils/backgroundLocation';

export const AutoCheckoutDebugger = () => {
  const [status, setStatus] = useState(null);
  const [stats, setStats] = useState(null);
  const [radius, setRadius] = useState(0);
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    try {
      const [statusData, statsData, radiusData] = await Promise.all([
        getBackgroundLocationStatus(),
        getCronTaskStats(),
        attendanceService.getCurrentCheckoutRadius() // Fixed!
      ]);
      
      setStatus(statusData);
      setStats(statsData);
      setRadius(radiusData);
      
      console.log('📊 DEBUG STATUS:', {
        isRunning: statusData.isRunning,
        canAutoCheckout: statusData.canAutoCheckout,
        radius: radiusData,
        interval: statsData?.interval
      });
    } catch (error) {
      console.error('Debug status error:', error);
    }
  };

  const handleManualCheck = async () => {
    setLoading(true);
    try {
      console.log('\n🧪 USER TRIGGERED MANUAL CHECK...\n');
      const result = await manualLocationCheck();
      setLastResult(result);
      
      Alert.alert(
        'Manual Check Complete',
        `Action: ${result.action}\nSuccess: ${result.success}\n\nCheck console for details!`,
        [{ text: 'OK' }]
      );
      
      await loadStatus();
    } catch (error) {
      console.error('Manual check error:', error);
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStartStop = async () => {
    try {
      if (status?.isRunning) {
        await stopBackgroundLocation();
        Alert.alert('Stopped', 'Background tracking stopped');
      } else {
        const result = await startBackgroundLocation();
        Alert.alert(
          result.success ? 'Started' : 'Error',
          result.message || result.userMessage
        );
      }
      await loadStatus();
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🧪 Auto Checkout Debugger</Text>
        <Text style={styles.subtitle}>Testing Tool - Remove in Production</Text>
      </View>

      {/* Status Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📊 Current Status</Text>
        <View style={styles.statusRow}>
          <Text style={styles.label}>Background Task:</Text>
          <Text style={[styles.value, status?.isRunning ? styles.success : styles.error]}>
            {status?.isRunning ? '✅ Running' : '❌ Stopped'}
          </Text>
        </View>
        <View style={styles.statusRow}>
          <Text style={styles.label}>Can Auto Checkout:</Text>
          <Text style={[styles.value, status?.canAutoCheckout ? styles.success : styles.error]}>
            {status?.canAutoCheckout ? '✅ YES' : '❌ NO'}
          </Text>
        </View>
        <View style={styles.statusRow}>
          <Text style={styles.label}>Checkout Radius:</Text>
          <Text style={styles.value}>{radius}m</Text>
        </View>
        {stats && (
          <>
            <View style={styles.statusRow}>
              <Text style={styles.label}>Check Interval:</Text>
              <Text style={styles.value}>{stats.interval}</Text>
            </View>
            <View style={styles.statusRow}>
              <Text style={styles.label}>Distance Trigger:</Text>
              <Text style={styles.value}>{stats.distanceTrigger}</Text>
            </View>
          </>
        )}
      </View>

      {/* Permissions Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🔐 Permissions</Text>
        <View style={styles.statusRow}>
          <Text style={styles.label}>Foreground:</Text>
          <Text style={[styles.value, status?.permissions?.foreground ? styles.success : styles.error]}>
            {status?.permissions?.foreground ? '✅ Granted' : '❌ Denied'}
          </Text>
        </View>
        <View style={styles.statusRow}>
          <Text style={styles.label}>Background:</Text>
          <Text style={[styles.value, status?.permissions?.background ? styles.success : styles.error]}>
            {status?.permissions?.background ? '✅ Granted' : '❌ Denied'}
          </Text>
        </View>
        {status?.permissions?.backgroundStatus && (
          <Text style={styles.hint}>
            Status: {status.permissions.backgroundStatus}
          </Text>
        )}
      </View>

      {/* Last Result Card */}
      {lastResult && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📝 Last Check Result</Text>
          <View style={styles.statusRow}>
            <Text style={styles.label}>Action:</Text>
            <Text style={styles.value}>{lastResult.action}</Text>
          </View>
          <View style={styles.statusRow}>
            <Text style={styles.label}>Success:</Text>
            <Text style={[styles.value, lastResult.success ? styles.success : styles.error]}>
              {lastResult.success ? '✅ YES' : '❌ NO'}
            </Text>
          </View>
          {lastResult.message && (
            <Text style={styles.hint}>{lastResult.message}</Text>
          )}
          {lastResult.reasons && lastResult.reasons.length > 0 && (
            <>
              <Text style={styles.label}>Reasons:</Text>
              {lastResult.reasons.map((reason, idx) => (
                <Text key={idx} style={styles.reason}>• {reason}</Text>
              ))}
            </>
          )}
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={[styles.button, styles.primaryButton, loading && styles.buttonDisabled]}
          onPress={handleManualCheck}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? '⏳ Checking...' : '🧪 Manual Check NOW'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, status?.isRunning ? styles.dangerButton : styles.successButton]}
          onPress={handleStartStop}
        >
          <Text style={styles.buttonText}>
            {status?.isRunning ? '🛑 Stop Background Task' : '▶️ Start Background Task'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.secondaryButton]}
          onPress={loadStatus}
        >
          <Text style={styles.buttonText}>🔄 Refresh Status</Text>
        </TouchableOpacity>
      </View>

      {/* Instructions */}
      <View style={styles.instructionsCard}>
        <Text style={styles.cardTitle}>📖 How to Test</Text>
        <Text style={styles.instruction}>1️⃣ Make sure you've checked in</Text>
        <Text style={styles.instruction}>2️⃣ Ensure shift time has ended</Text>
        <Text style={styles.instruction}>3️⃣ Walk 2-3 steps away from office</Text>
        <Text style={styles.instruction}>4️⃣ Press "Manual Check NOW" button</Text>
        <Text style={styles.instruction}>5️⃣ Check console logs for details</Text>
        <Text style={styles.warningText}>
          ⚠️ Console logs show detailed execution info
        </Text>
        <Text style={styles.warningText}>
          💡 Radius is set to {radius}m for testing
        </Text>
      </View>

      {/* Console Hint */}
      <View style={styles.consoleHint}>
        <Text style={styles.consoleText}>
          👀 Watch Metro Bundler console for detailed logs!
        </Text>
        <Text style={styles.consoleSubtext}>
          You'll see: Location, Distance, Shift Status, API Calls
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#ff6b6b',
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitle: {
    fontSize: 12,
    color: '#fff',
    marginTop: 5,
    opacity: 0.9,
  },
  card: {
    backgroundColor: '#fff',
    margin: 10,
    padding: 15,
    borderRadius: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
  },
  label: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  value: {
    fontSize: 14,
    color: '#333',
    fontWeight: 'bold',
  },
  success: {
    color: '#4caf50',
  },
  error: {
    color: '#f44336',
  },
  hint: {
    fontSize: 12,
    color: '#999',
    marginTop: 5,
    fontStyle: 'italic',
  },
  reason: {
    fontSize: 12,
    color: '#666',
    marginLeft: 10,
    marginTop: 3,
  },
  buttonContainer: {
    padding: 10,
  },
  button: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryButton: {
    backgroundColor: '#2196f3',
  },
  secondaryButton: {
    backgroundColor: '#9e9e9e',
  },
  successButton: {
    backgroundColor: '#4caf50',
  },
  dangerButton: {
    backgroundColor: '#f44336',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  instructionsCard: {
    backgroundColor: '#fff3cd',
    margin: 10,
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ffc107',
  },
  instruction: {
    fontSize: 13,
    color: '#856404',
    marginVertical: 3,
  },
  warningText: {
    fontSize: 12,
    color: '#856404',
    marginTop: 10,
    fontWeight: 'bold',
  },
  consoleHint: {
    backgroundColor: '#e3f2fd',
    margin: 10,
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#2196f3',
    marginBottom: 20,
  },
  consoleText: {
    fontSize: 14,
    color: '#1976d2',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  consoleSubtext: {
    fontSize: 12,
    color: '#1976d2',
    textAlign: 'center',
    marginTop: 5,
  },
});
