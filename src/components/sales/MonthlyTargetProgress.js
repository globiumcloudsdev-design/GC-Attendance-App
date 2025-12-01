import { View, Text, StyleSheet } from 'react-native';
import { ProgressBar } from 'react-native-paper';

const MonthlyTargetProgress = ({ monthlyTarget, currentBookings, theme, currentMonth }) => {
  const progress = monthlyTarget > 0 ? Math.min(currentBookings / monthlyTarget, 1) : 0;
  const percentage = (progress * 100).toFixed(1);
  
  const getProgressColor = (progress) => {
    if (progress >= 1) return '#10B981'; // Green
    if (progress >= 0.7) return '#F59E0B'; // Orange
    return '#EF4444'; // Red
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          Monthly Target - {currentMonth}
        </Text>
        <Text style={[styles.percentage, { color: getProgressColor(progress) }]}>
          {percentage}%
        </Text>
      </View>
      
      <ProgressBar
        progress={progress}
        color={getProgressColor(progress)}
        style={styles.progressBar}
      />
      
      <View style={styles.stats}>
        <Text style={[styles.statText, { color: theme.colors.textSecondary }]}>
          {currentBookings} / {monthlyTarget} Sales
        </Text>
        <Text style={[styles.remainingText, { color: theme.colors.textSecondary }]}>
          {Math.max(0, monthlyTarget - currentBookings)} remaining
        </Text>
      </View>
      
      {progress >= 1 && (
        <Text style={[styles.congratsText, { color: '#10B981' }]}>
          🎉 Target Achieved!
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  percentage: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statText: {
    fontSize: 14,
  },
  remainingText: {
    fontSize: 14,
  },
  congratsText: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default MonthlyTargetProgress;