// components/LeaveRequestModal.js - EXPO MOBILE VERSION
import React, { useState, useContext } from 'react';
import { 
  Modal, 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  TextInput, 
  Platform, 
  Alert, 
  ScrollView 
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import AppButton from './AppButton';
import { ThemeContext } from '../context/ThemeContext';

const LeaveRequestModal = ({ visible, onClose, onSubmit }) => {
  const { theme } = useContext(ThemeContext);
  const [leaveType, setLeaveType] = useState('casual');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(null);
  const [reason, setReason] = useState('');
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  const getToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  };

  const formatDateForBackend = (date) => {
    if (!date) return null;
    return date.toISOString().split('T')[0]; // YYYY-MM-DD format
  };

  const handleStartDateChange = (event, selectedDate) => {
    setShowStartPicker(false);
    if (selectedDate) {
      const today = getToday();
      const selected = new Date(selectedDate);
      selected.setHours(0, 0, 0, 0);

      if (selected < today) {
        Alert.alert('Invalid Date', 'Start date cannot be in the past.');
        return;
      }
      setStartDate(selected);
      // If end date exists and is before new start date, clear it
      if (endDate && endDate < selected) {
        setEndDate(null);
      }
    }
  };

  const handleEndDateChange = (event, selectedDate) => {
    setShowEndPicker(false);
    if (selectedDate) {
      const selected = new Date(selectedDate);
      selected.setHours(0, 0, 0, 0);
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);

      if (selected < start) {
        Alert.alert('Invalid Date', 'End date cannot be before start date.');
        return;
      }
      setEndDate(selected);
    }
  };

  const handleSubmit = () => {
    if (!leaveType.trim()) {
      Alert.alert('Missing Information', 'Please select a leave type');
      return;
    }
    if (!reason.trim()) {
      Alert.alert('Missing Information', 'Please provide a reason');
      return;
    }

    // ✅ Prepare data for backend - use simple date strings
    const submitData = {
      leaveType,
      startDate: formatDateForBackend(startDate), // YYYY-MM-DD
      reason: reason.trim(),
    };

    // Only send endDate if it exists and is different from startDate
    if (endDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(endDate);
      end.setHours(0, 0, 0, 0);
      
      // Only send endDate if it's different from startDate
      if (end.getTime() !== start.getTime()) {
        submitData.endDate = formatDateForBackend(endDate);
      }
    }

    console.log('Submitting leave data:', submitData);
    onSubmit(submitData);
    resetForm();
  };

  const resetForm = () => {
    setLeaveType('casual');
    setStartDate(new Date());
    setEndDate(null);
    setReason('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const formatDisplayDate = (date) => {
    if (!date) return 'Not selected';
    return date.toLocaleDateString('en-PK', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getDaysDifference = () => {
    if (!endDate) return 1;
    
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(0, 0, 0, 0);
    
    const diffTime = Math.abs(end - start);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <View style={styles.overlay}>
        <View style={[styles.modalContainer, { backgroundColor: theme.colors.surface }]}>
          
          {/* Close Button */}
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <Text style={[styles.closeText, { color: theme.colors.error }]}>✖</Text>
          </TouchableOpacity>

          {/* Scrollable Content */}
          <ScrollView 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <Text style={[styles.title, { color: theme.colors.text }]}>📝 Apply for Leave</Text>

            {/* Leave Type */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.colors.text }]}>Leave Type *</Text>
              <View style={styles.leaveTypeContainer}>
                {['casual', 'sick', 'emergency', 'other'].map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.leaveTypeButton,
                      {
                        backgroundColor:
                          leaveType === type ? theme.colors.primary : 'transparent',
                        borderColor: theme.colors.border,
                      },
                    ]}
                    onPress={() => setLeaveType(type)}
                  >
                    <Text
                      style={[
                        styles.leaveTypeText,
                        {
                          color: leaveType === type ? '#fff' : theme.colors.text,
                          fontWeight: leaveType === type ? 'bold' : 'normal',
                        },
                      ]}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Start Date */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.colors.text }]}>Start Date *</Text>
              <TouchableOpacity
                style={[styles.dateField, { borderColor: theme.colors.border }]}
                onPress={() => setShowStartPicker(true)}
              >
                <Text style={[styles.dateText, { color: theme.colors.text }]}>
                  📅 {formatDisplayDate(startDate)}
                </Text>
              </TouchableOpacity>
              {showStartPicker && (
                <DateTimePicker
                  value={startDate}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  minimumDate={getToday()}
                  onChange={handleStartDateChange}
                />
              )}
            </View>

            {/* End Date */}
            <View style={styles.section}>
              <View style={styles.endDateHeader}>
                <Text style={[styles.label, { color: theme.colors.text }]}>
                  End Date (Optional)
                </Text>
                {endDate && (
                  <TouchableOpacity onPress={() => setEndDate(null)}>
                    <Text style={[styles.clearText, { color: theme.colors.error }]}>Clear</Text>
                  </TouchableOpacity>
                )}
              </View>
              <Text style={[styles.hint, { color: theme.colors.textSecondary }]}>
                Leave empty for single day leave
              </Text>
              <TouchableOpacity
                style={[
                  styles.dateField,
                  {
                    borderColor: theme.colors.border,
                    backgroundColor: endDate
                      ? theme.colors.surface
                      : theme.colors.background + '80',
                  },
                ]}
                onPress={() => setShowEndPicker(true)}
              >
                <Text
                  style={[
                    styles.dateText,
                    { color: endDate ? theme.colors.text : theme.colors.textSecondary },
                  ]}
                >
                  {endDate
                    ? `📅 ${formatDisplayDate(endDate)}`
                    : '📅 Select end date (optional)'}
                </Text>
              </TouchableOpacity>
              {showEndPicker && (
                <DateTimePicker
                  value={endDate || startDate}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  minimumDate={startDate}
                  onChange={handleEndDateChange}
                />
              )}
            </View>

            {/* Duration Info */}
            <View
              style={[
                styles.durationContainer,
                { backgroundColor: theme.colors.primary + '20' },
              ]}
            >
              <Text style={[styles.durationText, { color: theme.colors.primary }]}>
                ⏱️ Duration: {getDaysDifference()} day
                {getDaysDifference() !== 1 ? 's' : ''}
                {!endDate && ' (Single day)'}
              </Text>
            </View>

            {/* Reason */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.colors.text }]}>Reason *</Text>
              <TextInput
                style={[
                  styles.textArea,
                  {
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                    backgroundColor: theme.colors.background,
                  },
                ]}
                placeholder="Enter reason for leave..."
                placeholderTextColor={theme.colors.textSecondary}
                value={reason}
                onChangeText={setReason}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                maxLength={500}
              />
              <Text style={[styles.charCount, { color: theme.colors.textSecondary }]}>
                {reason.length}/500 characters
              </Text>
            </View>

            {/* Buttons */}
            <AppButton 
              title="Submit Leave Request" 
              onPress={handleSubmit} 
            />
            <TouchableOpacity
              onPress={handleClose}
              style={[styles.cancelBtn, { borderColor: theme.colors.border }]}
            >
              <Text style={[styles.cancelText, { color: theme.colors.textSecondary }]}>
                Cancel
              </Text>
            </TouchableOpacity>

            <Text style={[styles.note, { color: theme.colors.textSecondary }]}>
              * Required fields
            </Text>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 16,
    paddingTop: 40,
    paddingHorizontal: 20,
    paddingBottom: 20,
    maxHeight: '90%',
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 10,
    padding: 8,
  },
  closeText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  scrollContent: {
    paddingBottom: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  section: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  hint: {
    fontSize: 12,
    marginBottom: 8,
    fontStyle: 'italic',
  },
  leaveTypeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  leaveTypeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    minWidth: 80,
    alignItems: 'center',
  },
  leaveTypeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  dateField: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginVertical: 4,
  },
  dateText: {
    fontSize: 14,
  },
  endDateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  clearText: {
    fontSize: 12,
    fontWeight: '500',
  },
  durationContainer: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginVertical: 8,
  },
  durationText: {
    fontSize: 14,
    fontWeight: '600',
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    minHeight: 100,
  },
  charCount: {
    fontSize: 12,
    textAlign: 'right',
    marginTop: 4,
  },
  cancelBtn: {
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    marginTop: 8,
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '600',
  },
  note: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 12,
    fontStyle: 'italic',
  },
});

export default LeaveRequestModal;