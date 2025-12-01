// src/components/CheckoutRadiusSettings.js
// 📏 Checkout Radius Configuration Component
// Easily change auto checkout radius from UI

import { useEffect, useState } from 'react';
import {
    Alert,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { AUTO_CHECKOUT_CONFIG } from '../config/autoCheckoutConfig';
import { attendanceService } from '../services/attendanceService';

const CheckoutRadiusSettings = ({ onRadiusUpdate }) => {
  const [currentRadius, setCurrentRadius] = useState(1);
  const [newRadius, setNewRadius] = useState('1');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCurrentRadius();
  }, []);

  const loadCurrentRadius = async () => {
    try {
      const result = await attendanceService.getCurrentCheckoutRadius();
      if (result.success) {
        setCurrentRadius(result.radius);
        setNewRadius(String(result.radius));
      }
    } catch (error) {
      console.error('Error loading radius:', error);
    }
  };

  const handleUpdateRadius = async () => {
    const radiusValue = parseInt(newRadius, 10);
    
    if (isNaN(radiusValue) || radiusValue <= 0) {
      Alert.alert('Invalid Value', 'Please enter a valid number greater than 0');
      return;
    }

    if (radiusValue > 1000) {
      Alert.alert(
        'Large Radius',
        `Are you sure you want to set ${radiusValue} meters? This is quite large.`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Yes', onPress: () => performUpdate(radiusValue) }
        ]
      );
      return;
    }

    await performUpdate(radiusValue);
  };

  const performUpdate = async (radiusValue) => {
    setLoading(true);
    try {
      const success = await attendanceService.setCheckRadiusInStorage(radiusValue);
      
      if (success) {
        setCurrentRadius(radiusValue);
        Alert.alert(
          'Success!', 
          `Checkout radius updated to ${radiusValue} meters.\n\n` +
          `Auto checkout will trigger when you're ${radiusValue}m away from office.`
        );
        
        if (onRadiusUpdate) {
          onRadiusUpdate(radiusValue);
        }
      } else {
        Alert.alert('Error', 'Failed to update radius');
      }
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const setPresetRadius = (radius) => {
    setNewRadius(String(radius));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📏 Auto Checkout Radius</Text>
      
      {/* Current Radius Display */}
      <View style={styles.currentRadiusBox}>
        <Text style={styles.label}>Current Radius:</Text>
        <Text style={styles.currentRadiusText}>{currentRadius} meters</Text>
        <Text style={styles.helpText}>
          Auto checkout triggers when you're {currentRadius}m away from office
        </Text>
      </View>

      {/* Input Section */}
      <View style={styles.inputSection}>
        <Text style={styles.label}>Set New Radius (meters):</Text>
        <TextInput
          style={styles.input}
          value={newRadius}
          onChangeText={setNewRadius}
          keyboardType="numeric"
          placeholder="Enter radius in meters"
        />
      </View>

      {/* Preset Buttons */}
      <View style={styles.presetSection}>
        <Text style={styles.presetLabel}>Quick Presets:</Text>
        <View style={styles.presetButtons}>
          <TouchableOpacity 
            style={[styles.presetBtn, newRadius === '1' && styles.presetBtnActive]}
            onPress={() => setPresetRadius(1)}
          >
            <Text style={[styles.presetBtnText, newRadius === '1' && styles.presetBtnTextActive]}>
              1m
            </Text>
            <Text style={styles.presetBtnDesc}>Exact</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.presetBtn, newRadius === '10' && styles.presetBtnActive]}
            onPress={() => setPresetRadius(10)}
          >
            <Text style={[styles.presetBtnText, newRadius === '10' && styles.presetBtnTextActive]}>
              10m
            </Text>
            <Text style={styles.presetBtnDesc}>Small</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.presetBtn, newRadius === '50' && styles.presetBtnActive]}
            onPress={() => setPresetRadius(50)}
          >
            <Text style={[styles.presetBtnText, newRadius === '50' && styles.presetBtnTextActive]}>
              50m
            </Text>
            <Text style={styles.presetBtnDesc}>Medium</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.presetBtn, newRadius === '100' && styles.presetBtnActive]}
            onPress={() => setPresetRadius(100)}
          >
            <Text style={[styles.presetBtnText, newRadius === '100' && styles.presetBtnTextActive]}>
              100m
            </Text>
            <Text style={styles.presetBtnDesc}>Large</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Recommendations */}
      <View style={styles.recommendationBox}>
        <Text style={styles.recommendationTitle}>💡 Recommendations:</Text>
        <Text style={styles.recommendationText}>• 1m - Most accurate (testing)</Text>
        <Text style={styles.recommendationText}>• 10-20m - Small office</Text>
        <Text style={styles.recommendationText}>• 50-100m - Medium office with parking</Text>
        <Text style={styles.recommendationText}>• 100-200m - Large campus</Text>
      </View>

      {/* Update Button */}
      <TouchableOpacity 
        style={styles.updateButton}
        onPress={handleUpdateRadius}
        disabled={loading}
      >
        <Text style={styles.updateButtonText}>
          {loading ? 'Updating...' : 'Update Radius'}
        </Text>
      </TouchableOpacity>

      {/* Info */}
      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          ℹ️ Default radius is {AUTO_CHECKOUT_CONFIG.CHECKOUT_RADIUS}m (set in config file)
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginVertical: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  currentRadiusBox: {
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  label: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  currentRadiusText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 4,
  },
  helpText: {
    fontSize: 11,
    color: '#1565C0',
  },
  inputSection: {
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FAFAFA',
    marginTop: 8,
  },
  presetSection: {
    marginBottom: 16,
  },
  presetLabel: {
    fontSize: 13,
    color: '#666',
    marginBottom: 8,
  },
  presetButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  presetBtn: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 4,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  presetBtnActive: {
    backgroundColor: '#E3F2FD',
    borderColor: '#2196F3',
  },
  presetBtnText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
  },
  presetBtnTextActive: {
    color: '#2196F3',
  },
  presetBtnDesc: {
    fontSize: 10,
    color: '#999',
    marginTop: 2,
  },
  recommendationBox: {
    backgroundColor: '#FFF3E0',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  recommendationTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#F57C00',
    marginBottom: 8,
  },
  recommendationText: {
    fontSize: 11,
    color: '#E65100',
    marginBottom: 2,
  },
  updateButton: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  updateButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  infoBox: {
    backgroundColor: '#F5F5F5',
    padding: 10,
    borderRadius: 6,
  },
  infoText: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
  },
});

export default CheckoutRadiusSettings;
