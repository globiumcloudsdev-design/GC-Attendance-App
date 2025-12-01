// // context/AuthContext.js
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { createContext, useEffect, useState } from 'react';
// import { agentService } from '../services/agentService';

// export const AuthContext = createContext();

// export const AuthProvider = ({ children }) => {
//   const [isLoggedIn, setIsLoggedIn] = useState(false);
//   const [user, setUser] = useState(null);
//   const [isLoading, setIsLoading] = useState(true);
//   const [token, setToken] = useState(null);

//   // Token validation function
//   const validateToken = async (token) => {
//     try {
//       if (!token || typeof token !== 'string') {
//         return false;
//       }

//       const parts = token.split('.');
//       if (parts.length !== 3) {
//         return false;
//       }

//       try {
//         const payload = JSON.parse(atob(parts[1]));

//         // Check expiration with buffer (5 minutes)
//         if (payload.exp && (payload.exp * 1000) < (Date.now() - 300000)) {
//           console.log('⏰ Token expired');
//           return false;
//         }

//         // Check if token has required fields for agent
//         if (!payload.id && !payload.agentId) {
//           console.log('❌ Token missing required fields');
//           return false;
//         }

//         return true;
//       } catch (decodeError) {
//         console.error('Token decode error:', decodeError);
//         return false;
//       }
//     } catch (error) {
//       console.error('Token validation error:', error);
//       return false;
//     }
//   };

//   // Load auth state on app start
//   useEffect(() => {
//     const loadAuthState = async () => {
//       try {
//         console.log('🔄 Loading auth state...');
//         const storedToken = await AsyncStorage.getItem('agentToken');
//         console.log('🔑 Token from storage:', storedToken ? 'Exists' : 'Not found');

//         if (storedToken) {
//           const isValid = await validateToken(storedToken);

//           if (isValid) {
//             console.log('✅ Token is valid, fetching profile...');
//             setToken(storedToken);

//             // Fetch fresh profile data
//             try {
//               const profileResponse = await agentService.getProfile();
//               if (profileResponse.agent) {
//                 setUser(profileResponse.agent);
//                 setIsLoggedIn(true);
//                 console.log('🎉 Auto-login successful');
//               } else {
//                 throw new Error('No agent data in profile');
//               }
//             } catch (profileError) {
//               console.error('Profile fetch failed:', profileError);
//               await logout();
//             }
//           } else {
//             console.log('❌ Token expired or invalid');
//             await logout();
//           }
//         } else {
//           console.log('❌ No token found');
//           setIsLoggedIn(false);
//         }
//       } catch (error) {
//         console.error('Error loading auth state:', error);
//         setIsLoggedIn(false);
//       } finally {
//         setIsLoading(false);
//         console.log('🏁 Auth loading completed');
//       }
//     };

//     loadAuthState();
//   }, []);

//   // Login function
//   const login = async (agentId, password) => {
//     try {
//       setIsLoading(true);
//       console.log('🔐 Attempting login for:', agentId);

//       const response = await agentService.login(agentId, password);

//       if (response.token) {
//         console.log('✅ Login successful, token received');

//         // Store token
//         await AsyncStorage.setItem('agentToken', response.token);
//         setToken(response.token);

//         // Store agent data if available
//         if (response.agent) {
//           await AsyncStorage.setItem('agentData', JSON.stringify(response.agent));
//           setUser(response.agent);
//         }

//         setIsLoggedIn(true);
//         console.log('👤 Login process completed');

//         return { success: true, data: response };
//       } else {
//         console.log('❌ Login failed - no token in response');
//         return { success: false, error: 'Login failed - no token received' };
//       }
//     } catch (error) {
//       console.error('Login error:', error);
//       let errorMessage = 'Login failed';

//       if (error.response?.status === 500) {
//         errorMessage = 'Server error. Please try again later.';
//       } else if (error.response?.status === 401) {
//         errorMessage = 'Invalid Agent ID or Password';
//       } else if (error.message?.includes('Network Error')) {
//         errorMessage = 'Network error. Please check your connection.';
//       } else if (error.message) {
//         errorMessage = error.message;
//       }

//       return {
//         success: false,
//         error: errorMessage
//       };
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // Logout function
//   const logout = async () => {
//     try {
//       console.log('🚪 Logging out...');
//       await AsyncStorage.multiRemove(['agentToken', 'agentData']);
//       setUser(null);
//       setIsLoggedIn(false);
//       setToken(null);
//       console.log('✅ Logout successful');
//     } catch (error) {
//       console.error('Logout error:', error);
//     }
//   };

//   // Refresh user data
//   const refreshUserData = async () => {
//     try {
//       console.log('🔄 Refreshing user data...');
//       const profileResponse = await agentService.getProfile();
//       if (profileResponse.agent) {
//         setUser(profileResponse.agent);
//         await AsyncStorage.setItem('agentData', JSON.stringify(profileResponse.agent));
//         console.log('✅ User data refreshed');
//         return profileResponse.agent;
//       } else {
//         throw new Error('No agent data in profile');
//       }
//     } catch (error) {
//       console.error('Error refreshing user data:', error);
//       // If profile fetch fails, logout user
//       await logout();
//       throw error;
//     }
//   };

//   // Check if token is valid
//   const checkTokenValidity = async () => {
//     try {
//       const storedToken = await AsyncStorage.getItem('agentToken');
//       if (!storedToken) return false;

//       return await validateToken(storedToken);
//     } catch (error) {
//       console.error('Token validity check error:', error);
//       return false;
//     }
//   };

//   return (
//     <AuthContext.Provider value={{
//       isLoggedIn,
//       user,
//       login,
//       logout,
//       isLoading,
//       refreshUserData,
//       token,
//       checkTokenValidity
//     }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };





// context/AuthContext.js
import React, { createContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { agentService } from '../services/agentService';
import api, { registerLogoutHandler } from '../lib/api'; // adjust path if needed
// If you exported registerLogoutHandler separately, import it like above.

export const AuthContext = createContext();

const JWT_DECODE_BUFFER_MS = 0; // we treat valid until exp*1000 > Date.now()
const NEAR_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes

// Robust base64 decode for RN + web
const base64Decode = (b64) => {
  try {
    if (typeof atob === 'function') {
      return atob(b64);
    }
  } catch (e) {
    // fallthrough
  }
  try {
    // Node/React Native buffer approach
    // Buffer may exist in some RN configs; protect against missing Buffer
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(b64, 'base64').toString('utf8');
    }
  } catch (e) {
    // fallthrough
  }
  // As a last resort, try decoding with decodeURIComponent (handles URL-safe base64)
  try {
    const padded = b64.replace(/-/g, '+').replace(/_/g, '/');
    const pad = padded.length % 4 === 0 ? '' : '='.repeat(4 - (padded.length % 4));
    const decoded = decodeURIComponent(
      Array.prototype.map
        .call(atob(padded + pad), (c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return decoded;
  } catch (e) {
    console.warn('base64 decode fallback failed', e);
    return null;
  }
};

const decodeJwtPayload = (token) => {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const payloadJson = base64Decode(parts[1]);
    if (!payloadJson) return null;
    return JSON.parse(payloadJson);
  } catch (e) {
    console.error('JWT decode error:', e);
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [token, setToken] = useState(null);

  // Register a handler so API client can notify about token expiry
  useEffect(() => {
    registerLogoutHandler(async ({ reason }) => {
      console.log('API requested logout handler triggered:', reason);
      // We only auto-logout if token actually expired
      const storedToken = await AsyncStorage.getItem('agentToken');
      if (!storedToken) {
        await logout();
        return;
      }
      const payload = decodeJwtPayload(storedToken);
      if (!payload || (payload.exp && payload.exp * 1000 <= Date.now())) {
        // expired -> logout
        await logout();
      } else {
        // token still valid -> do not logout automatically; you may want to refresh
        console.log('Token still looks valid, not auto-logging out.');
      }
    });
  }, []);

  const validateToken = useCallback(async (tok) => {
    try {
      if (!tok || typeof tok !== 'string') return false;
      const payload = decodeJwtPayload(tok);
      if (!payload) return false;
      // Check required fields
      if (!payload.id && !payload.agentId) {
        console.log('❌ Token missing required fields');
        return false;
      }
      // Expiry check: token is valid if exp*1000 > now
      if (payload.exp && payload.exp * 1000 <= Date.now() + JWT_DECODE_BUFFER_MS) {
        console.log('⏰ Token expired (payload.exp is in the past)');
        return false;
      }
      return true;
    } catch (err) {
      console.error('Token validation error:', err);
      return false;
    }
  }, []);

  // Load auth state on app start
  useEffect(() => {
    const loadAuthState = async () => {
      try {
        console.log('🔄 Loading auth state...');
        const storedToken = await AsyncStorage.getItem('agentToken');
        console.log('🔑 Token from storage:', storedToken ? 'Exists' : 'Not found');

        if (storedToken) {
          const isValid = await validateToken(storedToken);

          if (isValid) {
            console.log('✅ Token is valid, fetching profile...');
            setToken(storedToken);

            // Fetch profile; if it fails but token still seems valid, retry once
            try {
              const profileResponse = await agentService.getProfile();
              if (profileResponse.agent) {
                setUser(profileResponse.agent);
                setIsLoggedIn(true);
                console.log('🎉 Auto-login successful');
              } else {
                throw new Error('No agent data in profile');
              }
            } catch (profileError) {
              console.error('Profile fetch failed:', profileError?.response?.data || profileError);
              // check token validity again before logout
              const stillValid = await validateToken(storedToken);
              if (stillValid) {
                // maybe transient server error — try one more time after short delay
                console.log('⚠️ Profile fetch failed but token valid, retrying once...');
                try {
                  await new Promise((r) => setTimeout(r, 800));
                  const retryResp = await agentService.getProfile();
                  if (retryResp.agent) {
                    setUser(retryResp.agent);
                    setIsLoggedIn(true);
                    console.log('🎉 Auto-login successful after retry');
                  } else {
                    throw new Error('No agent data in profile on retry');
                  }
                } catch (retryErr) {
                  console.error('Retry profile fetch failed:', retryErr);
                  await logout();
                }
              } else {
                await logout();
              }
            }
          } else {
            console.log('❌ Token expired or invalid');
            await logout();
          }
        } else {
          console.log('❌ No token found');
          setIsLoggedIn(false);
        }
      } catch (error) {
        console.error('Error loading auth state:', error);
        setIsLoggedIn(false);
      } finally {
        setIsLoading(false);
        console.log('🏁 Auth loading completed');
      }
    };

    loadAuthState();
  }, [validateToken]);

  const login = async (agentId, password) => {
    try {
      setIsLoading(true);
      console.log('🔐 Attempting login for:', agentId);

      const response = await agentService.login(agentId, password);

      if (response.token) {
        console.log('✅ Login successful, token received');

        // Store token in AsyncStorage
        await AsyncStorage.setItem('agentToken', response.token);
        // Mirror to generic 'token' for compatibility (optional)
        try {
          await AsyncStorage.setItem('token', response.token);
        } catch (e) {}

        setToken(response.token);

        // Store agent data if available
        if (response.agent) {
          await AsyncStorage.setItem('agentData', JSON.stringify(response.agent));
          setUser(response.agent);
        }

        setIsLoggedIn(true);
        console.log('👤 Login process completed');

        return { success: true, data: response };
      } else {
        console.log('❌ Login failed - no token in response');
        return { success: false, error: 'Login failed - no token received' };
      }
    } catch (error) {
      console.error('Login error:', error);
      let errorMessage = 'Login failed';

      if (error.response?.status === 500) {
        errorMessage = 'Server error. Please try again later.';
      } else if (error.response?.status === 401) {
        errorMessage = 'Invalid Agent ID or Password';
      } else if (error.message?.includes('Network Error')) {
        errorMessage = 'Network error. Please check your connection.';
      } else if (error.message) {
        errorMessage = error.message;
      }

      return {
        success: false,
        error: errorMessage,
      };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      console.log('🚪 Logging out...');
      await AsyncStorage.multiRemove(['agentToken', 'agentData', 'token']);
      setUser(null);
      setIsLoggedIn(false);
      setToken(null);
      console.log('✅ Logout successful');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const refreshUserData = async () => {
    try {
      console.log('🔄 Refreshing user data...');
      const profileResponse = await agentService.getProfile();
      if (profileResponse.agent) {
        setUser(profileResponse.agent);
        await AsyncStorage.setItem('agentData', JSON.stringify(profileResponse.agent));
        console.log('✅ User data refreshed');
        return profileResponse.agent;
      } else {
        throw new Error('No agent data in profile');
      }
    } catch (error) {
      console.error('Error refreshing user data:', error);
      // If profile fetch fails, logout user (best-effort)
      await logout();
      throw error;
    }
  };

  const checkTokenValidity = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('agentToken');
      if (!storedToken) return false;
      return await validateToken(storedToken);
    } catch (error) {
      console.error('Token validity check error:', error);
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        user,
        login,
        logout,
        isLoading,
        refreshUserData,
        token,
        checkTokenValidity,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};