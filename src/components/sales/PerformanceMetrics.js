// src/components/sales/PerformanceMetrics.js
import { View, Text, StyleSheet } from 'react-native';

const PerformanceMetrics = ({ data, theme }) => {
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
        Performance Metrics
      </Text>
      
      <View style={styles.metricsGrid}>
        {/* <View style={[styles.metricCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.metricValue, { color: theme.colors.primary }]}>
            {data.conversionRate?.toFixed(1)}%
          </Text>
          <Text style={[styles.metricLabel, { color: theme.colors.textSecondary }]}>
            Conversion Rate
          </Text>
        </View>
        
        <View style={[styles.metricCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.metricValue, { color: theme.colors.primary }]}>
            Rs {data.avgOrderValue?.toLocaleString() || 0}
          </Text>
          <Text style={[styles.metricLabel, { color: theme.colors.textSecondary }]}>
            Avg. Order Value
          </Text>
        </View> */}

        <View style={[styles.metricCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.metricValue, { color: '#10B981' }]}>
            {data.completedBookings || 0}
          </Text>
          <Text style={[styles.metricLabel, { color: theme.colors.textSecondary }]}>
            Completed
          </Text>
        </View>

        <View style={[styles.metricCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.metricValue, { color: '#F59E0B' }]}>
            {data.totalBookings || 0}
          </Text>
          <Text style={[styles.metricLabel, { color: theme.colors.textSecondary }]}>
            Total Bookings
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricCard: {
    width: '48%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
});

export default PerformanceMetrics;