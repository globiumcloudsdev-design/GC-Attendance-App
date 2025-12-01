// components/LocationStatusCard.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ThemeContext } from '../context/ThemeContext';

const LocationStatusCard = ({ distance, checkRadius, loading }) => {
  const { theme } = React.useContext(ThemeContext);

  const getStatusColor = () => {
    if (loading) return theme.colors.textSecondary;
    if (distance === null) return '#FF6B6B';
    if (distance <= checkRadius) return '#4CAF50';
    return '#FF9800';
  };

  const getStatusText = () => {
    if (loading) return 'Checking location...';
    if (distance === null) return '📍 Location unavailable';
    if (distance <= checkRadius) return '✅ Within office range';
    return '❌ Out of office range';
  };

  return (
    <View style={[styles.statusCard, { backgroundColor: theme.colors.card,  borderColor: theme.colors.border  }]}>
      <Text style={[styles.cardTitle, { color: theme.colors.text }]}>
        📍 Location Status
      </Text>
      <View style={styles.statusRow}>
        <View style={[styles.statusIndicator, { backgroundColor: getStatusColor() }]} />
        <Text style={[styles.statusMessage, { color: getStatusColor() }]}>
          {getStatusText()}
        </Text>
      </View>
      <View style={styles.detailRow}>
        <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>
          Distance:
        </Text>
        <Text style={[styles.detailValue, { color: theme.colors.text }]}>
          {distance ? `${distance.toFixed(0)} meters` : 'Unknown'}
        </Text>
      </View>
      <View style={styles.detailRow}>
        <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>
          Required Range:
        </Text>
        <Text style={[styles.detailValue, { color: theme.colors.text }]}>
          Within {checkRadius} meters
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  statusCard: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
        borderWidth: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusMessage: {
    fontSize: 16,
    fontWeight: '600',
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

export default LocationStatusCard;