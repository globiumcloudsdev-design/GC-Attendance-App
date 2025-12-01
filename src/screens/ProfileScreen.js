// screens/ProfileScreen.js
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useContext, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import AppButton from '../components/AppButton';
import Header from '../components/Header';
import { toast } from '../components/ToastProvider';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import { agentService } from '../services/agentService';

// /*
//   Key fixes applied:
//   1. Added `keyboardShouldPersistTaps="handled"` and `keyboardDismissMode="none"` on ScrollView so taps/typing don't dismiss the keyboard.
//   2. Moved the small item components outside the main component and wrapped them with React.memo to avoid recreating them on each render (this can make TextInput lose focus).
//   3. Used useCallback for handleInputChange to keep a stable function reference.
//   4. Set `blurOnSubmit={false}` on TextInput to avoid losing focus on submit and added `onSubmitEditing` as a no-op.
//   5. Minor style/layout tweaks to avoid layout jumps while typing (minWidth + flexible container).
// */

// // Read-only Profile Item Component (memoized)
const ProfileItem = React.memo(({ label, value, icon, theme }) => (
  <View style={[styles.profileItem, { backgroundColor: theme.colors.card, borderBottomColor: theme.colors.border }]}>
    <View style={styles.profileItemLeft}>
      <Text style={[styles.profileIcon, { color: theme.colors.primary }]}>
        {icon}
      </Text>
      <Text style={[styles.profileLabel, { color: theme.colors.textSecondary }]}>
        {label}
      </Text>
    </View>
    <Text style={[styles.profileValue, { color: theme.colors.text }]}> {value || 'Not available'}</Text>
  </View>
));

// // Editable Profile Item Component (memoized)
const EditableProfileItem = React.memo(({ label, value, icon, field, editable = true, editing, formData, onChangeText, errors, theme }) => (
  <View style={[styles.profileItem, { backgroundColor: theme.colors.card, borderBottomColor: theme.colors.border }]}>
    <View style={styles.profileItemLeft}>
      <Text style={[styles.profileIcon, { color: theme.colors.primary }]}>
        {icon}
      </Text>
      <Text style={[styles.profileLabel, { color: theme.colors.textSecondary }]}>
        {label}
      </Text>
    </View>

    {editing && editable ? (
      <View style={styles.inputContainer}>
        <TextInput
          style={[
            styles.input,
            {
              color: theme.colors.text,
              backgroundColor: theme.colors.background,
              borderColor: errors[field] ? '#FF6B6B' : theme.colors.border,
            },
          ]}
          value={formData[field]}
          onChangeText={(value) => {
            // If this is phone field, enforce Pakistan format helpers
            if (field === 'phone') {
              let digits = value.replace(/\D/g, '');

              // If user types 03XXXXXXXXX convert to +92XXXXXXXXXX
              if (digits.startsWith('03')) digits = '+92' + digits.slice(1);

              // Limit to max 13 characters (e.g. +92XXXXXXXXXX)
              if (digits.length > 13) digits = digits.slice(0, 13);

              onChangeText(field, digits);
            } else {
              onChangeText(field, value);
            }
          }}
          placeholder={field === 'phone' ? '03XXXXXXXXX' : `Enter ${label.toLowerCase()}`}
          placeholderTextColor={theme.colors.textSecondary}
          keyboardType={field === 'phone' ? 'phone-pad' : 'default'}
          blurOnSubmit={false}
          onSubmitEditing={() => {}}
          returnKeyType="done"
          maxLength={field === 'phone' ? 13 : undefined}
        />
        {errors[field] && <Text style={styles.errorText}>{errors[field]}</Text>}
      </View>
    ) : (
      <Text style={[styles.profileValue, { color: theme.colors.text }]}>{value || 'Not available'}</Text>
    )}
  </View>
));

const ProfileScreen = ({ navigation }) => {
  const { theme } = useContext(ThemeContext);
  const { user, logout, refreshUserData } = useContext(AuthContext);

  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    agentName: user?.agentName || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  const [errors, setErrors] = useState({});

  // Keep handler stable to avoid re-renders that may steal focus
  const handleInputChange = useCallback(
    (field, value) => {
      setFormData(prev => ({
        ...prev,
        [field]: value,
      }));

      if (errors[field]) {
        setErrors(prev => ({
          ...prev,
          [field]: '',
        }));
      }
    },
    [errors]
  );

  // Handle refresh profile
  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      await refreshUserData();
      toast.info('Profile refreshed');
    } catch (error) {
      toast.error('Failed to refresh profile');
    } finally {
      setRefreshing(false);
    }
  };

  const handleStartEdit = () => {
    setFormData({
      agentName: user?.agentName || '',
      email: user?.email || '',
      phone: user?.phone || '',
    });
    setEditing(true);
    setErrors({});
  };

  const handleCancelEdit = () => {
    setEditing(false);
    setFormData({
      agentName: user?.agentName || '',
      email: user?.email || '',
      phone: user?.phone || '',
    });
    setErrors({});
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.agentName.trim()) {
      newErrors.agentName = 'Name is required';
    } else if (formData.agentName.trim().length < 2) {
      newErrors.agentName = 'Name must be at least 2 characters';
    }

    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (formData.phone) {
      const phoneDigits = formData.phone.replace(/\D/g, '');
      // Accept Pakistan numbers: 92XXXXXXXXXX (country code +92 followed by 10 digits)
      if (!/^92\d{10}$/.test(phoneDigits)) {
        newErrors.phone = 'Enter valid Pakistan number (03XXXXXXXXX)';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveProfile = async () => {
    if (!validateForm()) {
      toast.error('Please fix the errors before saving');
      return;
    }

    try {
      setLoading(true);
      const updateData = {
        agentName: formData.agentName.trim(),
        ...(formData.email && { email: formData.email.trim() }),
        ...(formData.phone && { phone: formData.phone.trim() }),
      };

      const response = await agentService.updateProfile(updateData);

      if (response.success) {
        await refreshUserData();
        setEditing(false);
        toast.success('Profile updated successfully!');
      } else {
        throw new Error(response.error || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Profile update error:', error);
      let errorMessage = 'Failed to update profile';
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    // simple confirm
    // you may replace this with a nicer modal later
    // we will use toast to show a quick info after logout
    logout();
    toast.info('Logged out');
  };

  const getShiftTiming = () => {
    if (!user?.shift) return 'Not assigned';
    return `${user.shift.startTime} - ${user.shift.endTime}`;
  };

  if (!user) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Header title="Profile" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[styles.loadingText, { color: theme.colors.text }]}>Loading profile...</Text>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={[styles.container, { backgroundColor: theme.colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Header title="My Profile" />

        <ScrollView
          style={{ backgroundColor: theme.colors.background }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="none"
          nestedScrollEnabled
        >
          <View style={styles.content}>
            <View style={[styles.headerCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{user.agentName ? user.agentName.charAt(0).toUpperCase() : 'A'}</Text>
              </View>
              <Text style={[styles.name, { color: theme.colors.text }]}>{editing ? formData.agentName : user.agentName || 'Agent'}</Text>
              <Text style={[styles.agentId, { color: theme.colors.textSecondary }]}>ID: {user.agentId}</Text>
              <Text style={[styles.status, { color: user.isActive ? '#4CAF50' : '#FF6B6B' }]}>{user.isActive ? '🟢 Active' : '🔴 Inactive'}</Text>
            </View>

            <View style={[styles.detailsCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>📋 Personal Information</Text>

                {!editing ? (
                  <TouchableOpacity onPress={handleStartEdit} style={styles.editButton}>
                    <Text style={[styles.editButtonText, { color: theme.colors.primary }]}>✏️ Edit</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.editActions}>
                    <TouchableOpacity onPress={handleCancelEdit} style={styles.cancelButton}>
                      <Ionicons name="close-circle" size={26} color={theme.colors.error} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleSaveProfile} style={[styles.saveButton, { backgroundColor: theme.colors.primary }]} disabled={loading}>
                      {loading ? <ActivityIndicator color="#fff" size="small" /> : <Ionicons name="save-outline" size={26} color="#fff" />}
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              <EditableProfileItem label="Full Name" value={user.agentName} icon="👤" field="agentName" editing={editing} formData={formData} onChangeText={handleInputChange} errors={errors} theme={theme} />

              <ProfileItem label="Agent ID" value={user.agentId} icon="🆔" theme={theme} />

              <EditableProfileItem label="Email" value={user.email} icon="📧" field="email" editing={editing} formData={formData} onChangeText={handleInputChange} errors={errors} theme={theme} />

              <EditableProfileItem label="Phone" value={user.phone} icon="📞" field="phone" editing={editing} formData={formData} onChangeText={handleInputChange} errors={errors} theme={theme} />
            </View>

            <View style={[styles.detailsCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>🕐 Shift Details</Text>

              <ProfileItem label="Shift Name" value={user.shift?.name} icon="📅" theme={theme} />
              <ProfileItem label="Shift Timing" value={getShiftTiming()} icon="⏰" theme={theme} />
            </View>

            <View style={styles.actionsSection}>
              <AppButton title="🔄 Refresh Profile" onPress={handleRefresh} loading={refreshing} style={styles.actionButton} />

              <TouchableOpacity style={[styles.logoutButton, { backgroundColor: '#FF6B6B' }]} onPress={handleLogout}>
                <Text style={styles.logoutButtonText}>🚪 Logout</Text>
              </TouchableOpacity>
            </View>

            {editing && (
              <View style={[styles.infoCard, { backgroundColor: theme.colors.card }]}>
                <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>💡 You can edit your name, email, and phone number. Agent ID cannot be changed.</Text>
              </View>
            )}

            <View style={[styles.infoCard, { backgroundColor: theme.colors.card }]}>
              <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>💡 Need help? Contact your administrator for support.</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 16 },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 200 },
  loadingText: { marginTop: 16, fontSize: 16 },
  headerCard: { alignItems: 'center', padding: 24, borderRadius: 20, marginBottom: 20, borderWidth: 1 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#4A90E2', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  avatarText: { color: 'white', fontSize: 32, fontWeight: 'bold' },
  name: { fontSize: 24, fontWeight: 'bold', marginBottom: 4, textAlign: 'center' },
  agentId: { fontSize: 16, marginBottom: 8 },
  status: { fontSize: 14, fontWeight: '600' },
  detailsCard: { padding: 20, borderRadius: 16, marginBottom: 16, borderWidth: 1 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', flex: 1 },
  editButton: { paddingHorizontal: 12, paddingVertical: 6 },
  editButtonText: { fontSize: 14, fontWeight: '600' },
  editActions: { flexDirection: 'row', alignItems: 'center' },
  cancelButton: { padding: 8, marginRight: 8 },
  cancelButtonText: { fontSize: 16 },
  saveButton: { padding: 8, borderRadius: 6, minWidth: 36, alignItems: 'center' },
  saveButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  profileItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  profileItemLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  profileIcon: { fontSize: 16, marginRight: 12, width: 24 },
  profileLabel: { fontSize: 14, flex: 1 },
  profileValue: { fontSize: 14, fontWeight: '600', textAlign: 'right', flex: 1 },
  inputContainer: { flex: 1, alignItems: 'flex-end' },
  input: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, fontSize: 14, fontWeight: '600', minWidth: 150, textAlign: 'right' },
  errorText: { color: '#FF6B6B', fontSize: 10, marginTop: 4 },
  actionsSection: { marginBottom: 20 },
  actionButton: { marginBottom: 12 },
  logoutButton: { padding: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  logoutButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  infoCard: { padding: 16, borderRadius: 8, alignItems: 'center', marginBottom: 12 },
  infoText: { fontSize: 14, textAlign: 'center' },
  scrollContent: { paddingBottom: 40 },
});

export default ProfileScreen;

