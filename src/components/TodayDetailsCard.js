// components/TodayDetailsCard.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ThemeContext } from '../context/ThemeContext';

const TodayDetailsCard = ({ todayAttendance }) => {
  const { theme } = React.useContext(ThemeContext);

  const formatTime = (dateString) => {
    if (!dateString) return '--:--';
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <View style={[styles.detailsCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border  }]}>
      <Text style={[styles.cardTitle, { color: theme.colors.text }]}>
        📊 Today's Details
      </Text>

      <View style={styles.detailRow}>
        <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>
          Check-in Time:
        </Text>
        <Text style={[styles.detailValue, { color: theme.colors.text }]}>
          {formatTime(todayAttendance.checkInTime)}
        </Text>
      </View>

      {todayAttendance.checkOutTime && (
        <View style={styles.detailRow}>
          <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>
            Check-out Time:
          </Text>
          <Text style={[styles.detailValue, { color: theme.colors.text }]}>
            {formatTime(todayAttendance.checkOutTime)}
          </Text>
        </View>
      )}

      {todayAttendance.isLate && (
        <View style={styles.detailRow}>
          <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>
            Late Duration:
          </Text>
          <Text style={[styles.detailValue, { color: '#FF6B6B', fontWeight: 'bold' }]}>
            {todayAttendance.lateMinutes} minutes
          </Text>
        </View>
      )}

      {todayAttendance.isOvertime && (
        <View style={styles.detailRow}>
          <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>
            Overtime:
          </Text>
          <Text style={[styles.detailValue, { color: '#4CAF50', fontWeight: 'bold' }]}>
            {todayAttendance.overtimeMinutes} minutes
          </Text>
        </View>
      )}

      <View style={styles.detailRow}>
        <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>
          Status:
        </Text>
        <Text style={[
          styles.detailValue,
          {
            color: todayAttendance.status === 'present' ? '#4CAF50' : '#FF9800',
            fontWeight: 'bold'
          }
        ]}>
          {todayAttendance.status?.toUpperCase() || 'PRESENT'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  detailsCard: {
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  detailLabel: {
    fontSize: 14,
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'right',
    flex: 1,
  },
});

export default TodayDetailsCard;