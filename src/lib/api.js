// services/api.js
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const instance = axios.create({
  baseURL: 'https://gc-web-app.vercel.app/api',
  timeout: 30000,
});

// Optional: a place to register a logout handler from AuthContext
let logoutHandler = null;
export const registerLogoutHandler = (fn) => {
  logoutHandler = typeof fn === 'function' ? fn : null;
};

instance.interceptors.request.use(
  async (config) => {
    try {
      // Try agentToken first, then a generic 'token' (compatibility)
      const token =
        (await AsyncStorage.getItem('agentToken')) ||
        (await AsyncStorage.getItem('token')) ||
        null;

      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
        console.log('🔑 Token attached to request');
      } else {
        console.log('⚠️ No token available for request');
      }
    } catch (error) {
      console.error('Error getting token for request:', error);
    }
    return config;
  },
  (err) => Promise.reject(err)
);

instance.interceptors.response.use(
  (response) => {
    // Keep helpful debug logs
    console.log('✅ API Response:', response.status, response.config?.url || '');
    return response;
  },
  async (error) => {
    const url = error.config?.url;
    const status = error.response?.status;
    const message = error.message;

    console.error('❌ API Error:', {
      url,
      status,
      message,
      data: error.response?.data,
    });

    // If server sent 401 and claims token expired, optionally notify auth to logout
    // We do not auto-clear tokens here; instead, we can call a registered handler (if app wants)
    if (status === 401) {
      const errorMsg =
        (error.response?.data && (error.response.data.error || error.response.data.message)) ||
        '';

      // If the server explicitly says token expired, let auth layer handle it (via handler)
      if (logoutHandler && /expired|token/i.test(String(errorMsg))) {
        try {
          logoutHandler({ reason: 'token_expired', url, responseData: error.response?.data });
        } catch (e) {
          console.error('Error while calling registered logout handler:', e);
        }
      }
    }

    return Promise.reject(error);
  }
);

export default instance;