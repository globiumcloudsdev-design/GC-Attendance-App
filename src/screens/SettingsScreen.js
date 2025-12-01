import React, { useContext, useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert, Switch, ScrollView } from 'react-native';
import AppButton from '../components/AppButton';
import { useOfficeLocation } from '../context/LocationContext';
import Header from '../components/Header';
import { ThemeContext } from '../context/ThemeContext';
import { AuthContext } from '../context/AuthContext';
import { toast } from '../components/ToastProvider';

const SettingsScreen = () => {
  const { officeLocation, checkRadius, updateOfficeLocation, updateCheckRadius } = useOfficeLocation();
  const { theme, isDarkMode, toggleTheme } = useContext(ThemeContext);
  const { logout } = useContext(AuthContext);

  const [latitude, setLatitude] = useState(officeLocation.latitude.toString());
  const [longitude, setLongitude] = useState(officeLocation.longitude.toString());
  const [address, setAddress] = useState(officeLocation.address);
  const [radius, setRadius] = useState(checkRadius.toString());

  const handleSave = () => {
    // Validation
    if (!latitude || !longitude || !address || !radius) {
      toast.error('Error', 'Please fill all fields');
      return;
    }

    const newLocation = {
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      address: address
    };

    updateOfficeLocation(newLocation);
    updateCheckRadius(parseInt(radius));

    toast.success('Success', 'Office location updated successfully!');
  };

  const handleReset = () => {
    setLatitude(officeLocation.latitude.toString());
    setLongitude(officeLocation.longitude.toString());
    setAddress(officeLocation.address);
    setRadius(checkRadius.toString());
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Header title="Settings" />
      <ScrollView style={styles.scrollView}>
        {/* App Settings Section */}
        <View style={[styles.section, { backgroundColor: theme.colors.card }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>App Settings</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: theme.colors.text }]}>Dark Mode</Text>
              <Text style={[styles.settingDescription, { color: theme.colors.textSecondary }]}>
                {isDarkMode ? 'Dark theme enabled' : 'Light theme enabled'}
              </Text>
            </View>
            <Switch 
              value={isDarkMode} 
              onValueChange={toggleTheme}
              thumbColor={isDarkMode ? theme.colors.primary : '#f4f3f4'}
              trackColor={{ false: '#767577', true: theme.colors.primary + '80' }}
            />
          </View>
        </View>

        {/* Office Location Section */}
        <View style={[styles.section, { backgroundColor: theme.colors.card }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Office Location</Text>
          
          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.colors.text }]}>Latitude</Text>
              <TextInput
                style={[
                  styles.input, 
                  { 
                    backgroundColor: theme.colors.background,
                    color: theme.colors.text,
                    borderColor: theme.colors.textSecondary
                  }
                ]}
                value={latitude}
                onChangeText={setLatitude}
                keyboardType="numeric"
                placeholder="Enter latitude"
                placeholderTextColor={theme.colors.textSecondary}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.colors.text }]}>Longitude</Text>
              <TextInput
                style={[
                  styles.input, 
                  { 
                    backgroundColor: theme.colors.background,
                    color: theme.colors.text,
                    borderColor: theme.colors.textSecondary
                  }
                ]}
                value={longitude}
                onChangeText={setLongitude}
                keyboardType="numeric"
                placeholder="Enter longitude"
                placeholderTextColor={theme.colors.textSecondary}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.colors.text }]}>Address</Text>
              <TextInput
                style={[
                  styles.input, 
                  { 
                    backgroundColor: theme.colors.background,
                    color: theme.colors.text,
                    borderColor: theme.colors.textSecondary,
                    height: 80,
                    textAlignVertical: 'top'
                  }
                ]}
                value={address}
                onChangeText={setAddress}
                multiline
                numberOfLines={3}
                placeholder="Enter office address"
                placeholderTextColor={theme.colors.textSecondary}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.colors.text }]}>Check-in Radius (meters)</Text>
              <TextInput
                style={[
                  styles.input, 
                  { 
                    backgroundColor: theme.colors.background,
                    color: theme.colors.text,
                    borderColor: theme.colors.textSecondary
                  }
                ]}
                value={radius}
                onChangeText={setRadius}
                keyboardType="numeric"
                placeholder="e.g., 100"
                placeholderTextColor={theme.colors.textSecondary}
              />
              <Text style={[styles.hint, { color: theme.colors.textSecondary }]}>
                How close you need to be for check-in
              </Text>
            </View>

            <View style={styles.buttonGroup}>
              <AppButton 
                title="Reset" 
                onPress={handleReset}
                style={[styles.button, { backgroundColor: theme.colors.textSecondary }]}
                textStyle={styles.buttonText}
              />
              <AppButton 
                title="Save Location" 
                onPress={handleSave}
                style={styles.button}
              />
            </View>
          </View>
        </View>

        {/* Account Section */}
        <View style={[styles.section, { backgroundColor: theme.colors.card }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Account</Text>
          
          <AppButton 
            title="Logout" 
            onPress={logout} 
            style={[styles.logoutButton, { backgroundColor: theme.colors.error || '#FF3B30' }]}
            textStyle={styles.logoutButtonText}
          />
        </View>

        {/* Current Settings Info */}
        <View style={[styles.section, { backgroundColor: theme.colors.card }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Current Settings</Text>
          
          <View style={styles.infoItem}>
            <Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>Office Location:</Text>
            <Text style={[styles.infoValue, { color: theme.colors.text }]}>{officeLocation.address}</Text>
          </View>
          
          <View style={styles.infoItem}>
            <Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>Coordinates:</Text>
            <Text style={[styles.infoValue, { color: theme.colors.text }]}>
              {officeLocation.latitude.toFixed(6)}, {officeLocation.longitude.toFixed(6)}
            </Text>
          </View>
          
          <View style={styles.infoItem}>
            <Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>Check-in Radius:</Text>
            <Text style={[styles.infoValue, { color: theme.colors.text }]}>{checkRadius} meters</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    margin: 16,
    padding: 20,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
  },
  form: {
    marginTop: 8,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  hint: {
    fontSize: 12,
    marginTop: 4,
    fontStyle: 'italic',
  },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  button: {
    flex: 1,
    marginHorizontal: 4,
  },
  buttonText: {
    color: '#FFFFFF',
  },
  logoutButton: {
    marginTop: 8,
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  infoLabel: {
    fontSize: 14,
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    flex: 2,
    textAlign: 'right',
    fontWeight: '500',
  },
});

export default SettingsScreen;