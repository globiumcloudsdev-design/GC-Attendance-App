// components/TodayStatusCard.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ThemeContext } from '../context/ThemeContext';

const TodayStatusCard = ({ todayAttendance, agentShift, workingTime }) => {
  const { theme } = React.useContext(ThemeContext);

  const getShiftTiming = () => {
    if (!agentShift) return 'No shift assigned';

    const formatTime = (timeStr) => {
      if (!timeStr) return '--:--';
      const [hours, minutes] = timeStr.split(':');
      return `${hours}:${minutes}`;
    };

    return `${formatTime(agentShift.startTime)} - ${formatTime(agentShift.endTime)}`;
  };

  const getCurrentStatus = () => {
    if (!todayAttendance) return 'Not Checked In';
    if (todayAttendance.checkOutTime) return 'Checked Out';
    return 'Checked In - Working';
  };

  const getStatusIcon = () => {
    if (!todayAttendance) return '❌';
    if (todayAttendance.checkOutTime) return '✅';
    return '🟢';
  };

  return (
    <View style={[styles.infoCard, { backgroundColor: theme.colors.card , borderColor: theme.colors.border }]}>
      <Text style={[styles.cardTitle, { color: theme.colors.text, }]}>
        📋 Today's Status
      </Text>
      <View style={styles.detailRow}>
        <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>
          Shift:
        </Text>
        <Text style={[styles.detailValue, { color: theme.colors.text }]}>
          {agentShift?.name || 'Not Assigned'}
        </Text>
      </View>
      <View style={styles.detailRow}>
        <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>
          Timing:
        </Text>
        <Text style={[styles.detailValue, { color: theme.colors.text }]}>
          {getShiftTiming()}
        </Text>
      </View>
      <View style={styles.detailRow}>
        <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>
          Status:
        </Text>
        <Text style={[styles.detailValue, {
          color: todayAttendance ? '#4CAF50' : '#FF9800',
          fontWeight: 'bold'
        }]}>
          {getStatusIcon()} {getCurrentStatus()}
        </Text>
      </View>

      {todayAttendance && !todayAttendance.checkOutTime && (
        <View style={styles.detailRow}>
          <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>
            Working Time:
          </Text>
          <Text style={[styles.detailValue, { color: theme.colors.primary, fontWeight: 'bold' }]}>
            ⏱️ {workingTime}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  infoCard: {
    padding: 20,
    marginBottom: 16,
    borderRadius: 16,
    borderWidth: 1,
    // borderColor: '#E0E0E0',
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

export default TodayStatusCard;