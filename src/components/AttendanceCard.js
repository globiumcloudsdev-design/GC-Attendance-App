// components/AttendanceCard.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ThemeContext } from '../context/ThemeContext';

const AttendanceCard = ({ attendance }) => {
  const { theme } = React.useContext(ThemeContext);

  const formatDate = (dateString) => {
    if (!dateString) return '--';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    if (!dateString) return '--:--';
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (attendance) => {
    if (!attendance.checkInTime) return '#FF6B6B';
    if (attendance.checkOutTime) return '#4CAF50';
    return '#FF9800';
  };

  const getStatusText = (attendance) => {
    if (!attendance.checkInTime) return 'Absent';
    if (attendance.checkOutTime) return 'Completed';
    return 'Checked In';
  };

  const calculateWorkingHours = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return '--';
    
    const checkInTime = new Date(checkIn);
    const checkOutTime = new Date(checkOut);
    const diffMs = checkOutTime - checkInTime;
    
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${hours}h ${minutes}m`;
  };

  return (
    <View style={[styles.attendanceCard, { backgroundColor: theme.colors.card }]}>
      <View style={styles.cardHeader}>
        <Text style={[styles.dateText, { color: theme.colors.text }]}>
          {formatDate(attendance.checkInTime)}
        </Text>
        <View style={[
          styles.statusBadge,
          { backgroundColor: getStatusColor(attendance) }
        ]}>
          <Text style={styles.statusText}>
            {getStatusText(attendance)}
          </Text>
        </View>
      </View>

      <View style={styles.timingRow}>
        <View style={styles.timeSlot}>
          <Text style={[styles.timeLabel, { color: theme.colors.textSecondary }]}>
            Check-in
          </Text>
          <Text style={[styles.timeValue, { color: theme.colors.text }]}>
            {formatTime(attendance.checkInTime)}
          </Text>
        </View>
        
        <View style={styles.timeSlot}>
          <Text style={[styles.timeLabel, { color: theme.colors.textSecondary }]}>
            Check-out
          </Text>
          <Text style={[styles.timeValue, { color: theme.colors.text }]}>
            {formatTime(attendance.checkOutTime)}
          </Text>
        </View>
        
        <View style={styles.timeSlot}>
          <Text style={[styles.timeLabel, { color: theme.colors.textSecondary }]}>
            Duration
          </Text>
          <Text style={[styles.timeValue, { color: theme.colors.text }]}>
            {calculateWorkingHours(attendance.checkInTime, attendance.checkOutTime)}
          </Text>
        </View>
      </View>

      {/* Additional Info */}
      <View style={styles.additionalInfo}>
        {attendance.isLate && (
          <View style={styles.infoBadge}>
            <Text style={[styles.infoText, { color: '#FF6B6B' }]}>
              ⏰ Late: {attendance.lateMinutes}m
            </Text>
          </View>
        )}
        
        {attendance.isOvertime && (
          <View style={styles.infoBadge}>
            <Text style={[styles.infoText, { color: '#4CAF50' }]}>
              💰 OT: {attendance.overtimeMinutes}m
            </Text>
          </View>
        )}
        
        <Text style={[styles.shiftText, { color: theme.colors.textSecondary }]}>
          {attendance.shift?.name || 'Shift'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  attendanceCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dateText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  timingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  timeSlot: {
    alignItems: 'center',
    flex: 1,
  },
  timeLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  timeValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  additionalInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    fontSize: 12,
    fontWeight: '500',
  },
  shiftText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
});

export default AttendanceCard;