import { useContext } from 'react';
import { Dimensions, Image, StyleSheet, Text, View } from 'react-native';
import { ThemeContext } from '../context/ThemeContext';

const { width, height } = Dimensions.get('window');

const SplashScreen = () => {
  const { theme } = useContext(ThemeContext);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.logoContainer}>
        <Image
          source={theme.images.logo}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={[styles.appTitle, { color: theme.colors.text }]}>
          GC EMS Attendance
        </Text>
        <Text style={[styles.appSubtitle, { color: theme.colors.textSecondary }]}>
          Managing Attendance with Ease
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: width * 0.4, // 40% of screen width
    height: width * 0.4,
    marginBottom: 20,
  },
  appTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  appSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.8,
  },
});

export default SplashScreen;
