import { useEffect, useState } from 'react';
import ToastProvider from '../src/components/ToastProvider';
import { AttendanceProvider } from '../src/context/AttendanceContext';
import { AuthProvider } from '../src/context/AuthContext';
import { LocationProvider } from '../src/context/LocationContext';
import { ThemeProvider } from '../src/context/ThemeContext';
import AppNavigator from '../src/navigation/AppNavigator';
import SplashScreen from '../src/theme/SplashScreen';

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 5000); // Show splash for 3 seconds

    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return (
      <ThemeProvider>
        <SplashScreen />
      </ThemeProvider>
    );
  }

  return (
    <AuthProvider>
      <ThemeProvider>
        <LocationProvider>
          <AttendanceProvider>
            <ToastProvider>
              <AppNavigator />
            </ToastProvider>
          </AttendanceProvider>
        </LocationProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}
