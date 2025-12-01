import { useContext } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ThemeContext } from '../context/ThemeContext';

const StatCard = ({ title, value, style , status = 'default'
}) => {
  const { theme } = useContext(ThemeContext);
  
  const getStatusStyle = () => {
    switch (status) {
      case 'success':
        return { backgroundColor: '#4CAF50', color: '#fff' };
      case 'warning':
        return { backgroundColor: '#FF9800', color: '#fff' };
      case 'error':
        return { backgroundColor: '#F44336', color: '#fff' };
      default:
        return { backgroundColor: theme.colors.card, color: theme.colors.text };
    }
  };
  const statusStyle = getStatusStyle();
  return (
    <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, style]}>
      <Text style={[styles.title, { color: theme.colors.textSecondary }]}>{title}</Text>
      <Text style={[styles.value, { color: theme.colors.text }]}>{value}</Text>
    </View>
  );
};
const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 80,
  },
  title: {
    fontSize: 14,
    marginBottom: 4,
    textAlign: 'center',
  },
  value: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default StatCard;
