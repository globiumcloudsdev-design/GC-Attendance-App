// src/components/AttendanceFilter.js
import React, { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ThemeContext } from '../context/ThemeContext';
import { attendanceService } from '../services/attendanceService';
import AppButton from './AppButton';

const AttendanceFilter = ({ visible, onClose, onApply, currentFilter }) => {
  const { theme } = useContext(ThemeContext);

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [firstAttendanceDate, setFirstAttendanceDate] = useState(null);
  const [loading, setLoading] = useState(true);

  const allMonths = [
    { id: 1, name: 'January' }, { id: 2, name: 'February' }, { id: 3, name: 'March' },
    { id: 4, name: 'April' }, { id: 5, name: 'May' }, { id: 6, name: 'June' },
    { id: 7, name: 'July' }, { id: 8, name: 'August' }, { id: 9, name: 'September' },
    { id: 10, name: 'October' }, { id: 11, name: 'November' }, { id: 12, name: 'December' }
  ];

  // Load first attendance date when modal opens
  useEffect(() => {
    if (visible) {
      loadFirstAttendanceDate();
    }
  }, [visible]);

  const loadFirstAttendanceDate = async () => {
    try {
      setLoading(true);
      const firstDate = await attendanceService.getFirstAttendanceDate();
      setFirstAttendanceDate(firstDate);
      console.log('✅ First attendance loaded:', firstDate);
    } catch (error) {
      console.error('Error loading first attendance date:', error);
      // Fallback to current date
      setFirstAttendanceDate({
        year: currentYear,
        month: currentMonth,
        date: now
      });
    } finally {
      setLoading(false);
    }
  };

  // Generate year list from first attendance year to current year
  const getAvailableYears = () => {
    if (!firstAttendanceDate) return [currentYear];
    
    const years = [];
    for (let y = firstAttendanceDate.year; y <= currentYear; y++) {
      years.push(y);
    }
    return years.length > 0 ? years : [currentYear];
  };

  // Get months depending on selected year and first attendance date
  const getMonthsForYear = (year) => {
    if (!firstAttendanceDate) return allMonths;

    // If year is before first attendance year, no months
    if (year < firstAttendanceDate.year) return [];

    // If year is after first attendance year but before current year
    if (year > firstAttendanceDate.year && year < currentYear) {
      return allMonths; // All 12 months available
    }

    // If selected year is the first attendance year
    if (year === firstAttendanceDate.year && year === currentYear) {
      // Both first year and current year - show from first month to current month
      return allMonths.filter(m => m.id >= firstAttendanceDate.month && m.id <= currentMonth);
    } else if (year === firstAttendanceDate.year) {
      // First attendance year - show from first month to December
      return allMonths.filter(m => m.id >= firstAttendanceDate.month);
    } else if (year === currentYear) {
      // Current year - show from January to current month
      return allMonths.filter(m => m.id <= currentMonth);
    }

    return allMonths;
  };

  useEffect(() => {
    if (currentFilter) {
      setSelectedYear(currentFilter.year || currentYear);
      setSelectedMonth(currentFilter.month || currentMonth);
    }
  }, [currentFilter]);

  // When year changes, validate selected month
  useEffect(() => {
    const availableMonths = getMonthsForYear(selectedYear);
    if (availableMonths.length > 0 && !availableMonths.find(m => m.id === selectedMonth)) {
      // If selected month is not available, set to first available month
      setSelectedMonth(availableMonths[0].id);
    }
  }, [selectedYear, firstAttendanceDate]);

  const handleApply = () => {
    onApply({ year: selectedYear, month: selectedMonth });
    onClose();
  };

  const handleReset = () => {
    setSelectedYear(currentYear);
    setSelectedMonth(currentMonth);
    onApply({ year: currentYear, month: currentMonth });
    onClose();
  };

  const years = getAvailableYears();
  const months = getMonthsForYear(selectedYear);

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.modalBox, { backgroundColor: theme.colors.background, borderColor: theme.colors.border }]}>
          <Text style={[styles.title, { color: theme.colors.text }]}>📅 Filter Attendance</Text>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
              <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
                Loading your attendance history...
              </Text>
            </View>
          ) : (
            <>
              {/* Info Text */}
              {firstAttendanceDate && (
                <View style={[styles.infoBox, { backgroundColor: theme.colors.card }]}>
                  <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
                    📊 Your attendance data available from {allMonths.find(m => m.id === firstAttendanceDate.month)?.name} {firstAttendanceDate.year}
                  </Text>
                </View>
              )}

              {/* Year Selection */}
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Select Year</Text>
              {years.length > 0 ? (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContainer}>
                  {years.map((year) => (
                    <TouchableOpacity
                      key={year}
                      onPress={() => setSelectedYear(year)}
                      style={[
                        styles.option,
                        { backgroundColor: selectedYear === year ? theme.colors.primary : theme.colors.card },
                      ]}
                    >
                      <Text style={[styles.optionText, { color: selectedYear === year ? '#fff' : theme.colors.text }]}>
                        {year}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              ) : (
                <Text style={[styles.noDataText, { color: theme.colors.textSecondary }]}>
                  No attendance data available
                </Text>
              )}

              {/* Month Selection */}
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Select Month</Text>
              {months.length > 0 ? (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContainer}>
                  {months.map((month) => (
                    <TouchableOpacity
                      key={month.id}
                      onPress={() => setSelectedMonth(month.id)}
                      style={[
                        styles.option,
                        { backgroundColor: selectedMonth === month.id ? theme.colors.primary : theme.colors.card },
                      ]}
                    >
                      <Text style={[styles.optionText, { color: selectedMonth === month.id ? '#fff' : theme.colors.text }]}>
                        {month.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              ) : (
                <Text style={[styles.noDataText, { color: theme.colors.textSecondary }]}>
                  No months available for selected year
                </Text>
              )}

              {/* Selected Info */}
              {months.length > 0 && (
                <View style={[styles.selectedBox, { backgroundColor: theme.colors.card }]}>
                  <Text style={[styles.selectedText, { color: theme.colors.text }]}>
                    Selected: {months.find(m => m.id === selectedMonth)?.name} {selectedYear}
                  </Text>
                </View>
              )}

              {/* Buttons */}
              <View style={styles.buttonRow}>
                <AppButton title="🔄 Reset" onPress={handleReset} style={[styles.button, { backgroundColor: '#6c757d' }]} />
                <AppButton 
                  title="✅ Apply" 
                  onPress={handleApply} 
                  style={[styles.button, { backgroundColor: theme.colors.primary }]}
                  disabled={months.length === 0}
                />
              </View>
            </>
          )}

          {/* Close Button */}
          <TouchableOpacity
            onPress={onClose}
            style={[styles.closeButton, { backgroundColor: '#dc3545' }]}
          >
            <Text style={styles.closeButtonText}>✖ Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16 },
  modalBox: { width: '100%', borderRadius: 16, padding: 20, borderWidth: 1, maxHeight: '85%' },
  title: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 },
  loadingContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 40 },
  loadingText: { marginTop: 12, fontSize: 14, textAlign: 'center' },
  infoBox: { padding: 12, borderRadius: 10, marginBottom: 16 },
  infoText: { fontSize: 13, textAlign: 'center', lineHeight: 18 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 8, marginTop: 10 },
  scrollContainer: { flexDirection: 'row', paddingVertical: 6 },
  option: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, marginRight: 8 },
  optionText: { fontSize: 14, fontWeight: '500' },
  noDataText: { fontSize: 14, fontStyle: 'italic', paddingVertical: 10, textAlign: 'center' },
  selectedBox: { marginTop: 15, marginBottom: 20, padding: 10, borderRadius: 10, alignItems: 'center' },
  selectedText: { fontSize: 15, fontWeight: 'bold' },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, marginBottom: 15 },
  button: { flex: 1, height: 45 },
  closeButton: { borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  closeButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});

export default AttendanceFilter;
