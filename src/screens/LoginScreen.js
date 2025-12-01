import { useNavigation } from '@react-navigation/native';
import { useContext, useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar
} from 'react-native';
import AppButton from '../components/AppButton';
import AppInput from '../components/AppInput';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';

const LoginScreen = () => {
  const [agentId, setAgentId] = useState(''); // Changed from userId to agentId
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);
  const navigation = useNavigation();

  // Handle Login
  const handleLogin = async () => {
    try {
      if (!agentId.trim() || !password.trim()) {
        Alert.alert('Error', 'Please enter both Agent ID and Password');
        return;
      }

      setIsLoading(true);
      const result = await login(agentId, password); // Now expecting object with success property
      setIsLoading(false);

      if (result.success) {
        // ✅ FIXED: Use correct navigation target
        // navigation.reset({
        //   index: 0,
        //   // routes: [{ name: 'Main' }], // Changed from 'MainTabs' to 'Main'
        //   routes: [{
        //     name: 'Main',
        //     state: {
        //       routes: [{ name: 'MainTabs' }]
        //     }
        //   }],
        // });
        navigation.replace('MainTabs');
      } else {
        console.log('Login Error', result.error);
        Alert.alert('Login Failed', result.error || 'Invalid Agent ID or Password');
      }
    } catch (error) {
      console.error('Login Exception:', error);
      Alert.alert('Login Failed', 'An unexpected error occurred. Please try again.');
    }
  };

  const handleForgotPassword = () => {
    Alert.alert('Forgot Password', 'Please contact your administrator to reset your password.');
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar
        barStyle={theme.colors.background === '#0D1117' ? 'light-content' : 'dark-content'}
        backgroundColor={theme.colors.background}
      />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Logo and Header Section */}
          <View style={styles.header}>
            <View style={[styles.logoContainer, { backgroundColor: theme.colors.primary + '15' }]}>
              <Image
                source={theme.images?.logo || require('../../assets/logo.png')}
                style={styles.logo}
                resizeMode="contain"
                onError={(e) => console.log('Logo load error:', e.nativeEvent.error)}
              />
            </View>
            <Text style={[styles.title, { color: theme.colors.text }]}>
              Globium Clouds
            </Text>
            <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
              Employee Management System
            </Text>
          </View>

          {/* Login Form */}
          <View style={[styles.formContainer, {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            shadowColor: theme.colors.text
          }]}>
            <Text style={[styles.formTitle, { color: theme.colors.text }]}>
              Welcome Back
            </Text>
            <Text style={[styles.formSubtitle, { color: theme.colors.textSecondary }]}>
              Sign in to your account
            </Text>

            <View style={styles.inputGroup}>
              <AppInput
                placeholder="Agent ID" // Changed from User ID to Agent ID
                value={agentId}
                onChangeText={setAgentId}
                icon="person-outline"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
              />
            </View>

            <View style={styles.inputGroup}>
              {/* <AppInput
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                icon="lock-closed-outline"
                autoCapitalize="none"
                returnKeyType="done"
                onSubmitEditing={handleLogin}
              /> */}
              <AppInput
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                icon="lock-closed-outline"
                returnKeyType="done"
                onSubmitEditing={handleLogin}
              />
            </View>

            {/* Login Button */}
            <AppButton
              title={isLoading ? "Signing In..." : "Sign In"}
              onPress={handleLogin}
              disabled={isLoading}
              loading={isLoading}
              style={styles.loginButton}
            />
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: theme.colors.textSecondary }]}>
              © 2025 Globium Clouds. All rights reserved.
            </Text>
            <Text style={[styles.versionText, { color: theme.colors.textSecondary }]}>
              Version 1.0.0
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
    paddingTop: 20,
  },
  logoContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    padding: 20,
  },
  logo: {
    width: 100,
    height: 100,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.8,
    letterSpacing: 0.3,
  },
  formContainer: {
    padding: 28,
    borderRadius: 20,
    borderWidth: 1,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    marginBottom: 30,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  formSubtitle: {
    fontSize: 16,
    marginBottom: 30,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  inputGroup: {
    marginBottom: 20,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 25,
    padding: 4,
  },
  forgotPasswordText: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  loginButton: {
    marginBottom: 20,
    height: 56,
  },
  demoHint: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  demoHintTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  demoHintText: {
    fontSize: 12,
    textAlign: 'center',
    letterSpacing: 0.3,
    lineHeight: 18,
  },
  footer: {
    alignItems: 'center',
    marginTop: 20,
    paddingBottom: 20,
  },
  footerText: {
    fontSize: 12,
    marginBottom: 6,
    letterSpacing: 0.3,
  },
  versionText: {
    fontSize: 10,
    opacity: 0.7,
    letterSpacing: 0.3,
  },
});

export default LoginScreen;
