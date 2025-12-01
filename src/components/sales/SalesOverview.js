// src/components/sales/SalesOverview.js
import { View, Text, StyleSheet } from 'react-native';

const SalesOverview = ({ data, theme, timeRange }) => {
  const { overview } = data;

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
        Sales Overview ({timeRange})
      </Text>
      
      <View style={styles.overviewGrid}>
        <View style={[styles.overviewCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.overviewValue, { color: theme.colors.primary }]}>
            {overview?.totalPromoCodes || 0}
          </Text>
          <Text style={[styles.overviewLabel, { color: theme.colors.textSecondary }]}>
            Total Promo Codes
          </Text>
        </View>
        
        <View style={[styles.overviewCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.overviewValue, { color: theme.colors.primary }]}>
            {overview.totalBookings}
          </Text>
          <Text style={[styles.overviewLabel, { color: theme.colors.textSecondary }]}>
            Total Sales
          </Text>
        </View>

        {/* <View style={[styles.overviewCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.overviewValue, { color: theme.colors.primary }]}>
            {overview?.activePromoCodes || 0}
          </Text>
          <Text style={[styles.overviewLabel, { color: theme.colors.textSecondary }]}>
            Active Codes
          </Text>
        </View> */}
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
  overviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  overviewCard: {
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
  overviewValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  overviewLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
});

export default SalesOverview;