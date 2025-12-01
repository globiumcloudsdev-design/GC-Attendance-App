import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';

const TimeRangeSelector = ({ timeRange, onTimeRangeChange, theme }) => {
  const ranges = [
    { key: 'day', label: 'Today' },
    { key: 'week', label: 'Week' },
    { key: 'month', label: 'Month' },
    { key: 'year', label: 'Year' },
  ];

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.text }]}>
        Time Period
      </Text>
      <View style={styles.rangeContainer}>
        {ranges.map((range) => (
          <TouchableOpacity
            key={range.key}
            style={[
              styles.rangeButton,
              {
                backgroundColor: timeRange === range.key 
                  ? theme.colors.primary 
                  : theme.colors.surface,
                borderColor: theme.colors.border,
              }
            ]}
            onPress={() => onTimeRangeChange(range.key)}
          >
            <Text
              style={[
                styles.rangeText,
                {
                  color: timeRange === range.key 
                    ? theme.colors.surface 
                    : theme.colors.text,
                }
              ]}
            >
              {range.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  rangeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  rangeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  rangeText: {
    fontSize: 14,
    fontWeight: '500',
  },
});

export default TimeRangeSelector;