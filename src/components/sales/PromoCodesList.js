// src/components/sales/PromoCodesList.js
import { View, Text, FlatList, StyleSheet } from 'react-native';

const PromoCodesList = ({ promoCodes, theme }) => {
  const renderPromoCode = ({ item }) => (
    <View style={[styles.promoCard, { backgroundColor: theme.colors.surface }]}>
      <View style={styles.promoHeader}>
        <Text style={[styles.promoCode, { color: theme.colors.primary }]}>
          {item.promoCode}
        </Text>
        <Text style={[styles.discount, { color: '#10B981' }]}>
          {item.discountPercentage}% OFF
        </Text>
      </View>
      
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: theme.colors.text }]}>
            {item.totalBookings}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Bookings
          </Text>
        </View>
        
        {/* <View style={styles.stat}>
          <Text style={[styles.statValue, { color: theme.colors.text }]}>
            Rs {item.totalRevenue?.toLocaleString()}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Revenue
          </Text>
        </View> */}
        
        {/* <View style={styles.stat}>
          <Text style={[styles.statValue, { color: theme.colors.text }]}>
            {item.conversionRate?.toFixed(1)}%
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Conversion
          </Text>
        </View> */}
      </View>
      
      <View style={styles.usageRow}>
        <Text style={[styles.usageText, { color: theme.colors.textSecondary }]}>
          Used: {item.usedCount} times
        </Text>
        {item.maxUsage && (
          <Text style={[styles.usageText, { color: theme.colors.textSecondary }]}>
            Limit: {item.maxUsage}
          </Text>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
        Promo Codes Performance ({promoCodes.length})
      </Text>
      
      {promoCodes.length === 0 ? (
        <Text style={[styles.noData, { color: theme.colors.textSecondary }]}>
          No promo codes found
        </Text>
      ) : (
        <FlatList
          data={promoCodes}
          renderItem={renderPromoCode}
          keyExtractor={(item) => item.promoCodeId?.toString() || item.promoCode}
          scrollEnabled={false}
          showsVerticalScrollIndicator={false}
        />
      )}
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
    marginBottom: 12,
  },
  noData: {
    textAlign: 'center',
    fontStyle: 'italic',
    padding: 20,
  },
  promoCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  promoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  promoCode: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  discount: {
    fontSize: 14,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  stat: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
  },
  usageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  usageText: {
    fontSize: 11,
  },
});

export default PromoCodesList;