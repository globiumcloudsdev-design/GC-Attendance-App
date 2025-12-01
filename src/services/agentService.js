// // services/agentService.js
// import api from '../lib/api';

// export const agentService = {
//   // Agent login
//   async login(agentId, password) {
//     try {
//       console.log('🔐 Agent login attempt:', { agentId });
      
//       const response = await api.post('/agents/login', {
//         agentId,
//         password
//       });
      
//       console.log('✅ Login response received');
//       return response.data;
//     } catch (error) {
//       console.error('❌ Login service error:', error.response?.data || error.message);
//       throw error;
//     }
//   },

//   // Get agent profile
//   async getProfile() {
//     try {
      
//       const response = await api.get('/agents/profile');
//       return response.data;
//     } catch (error) {
//       console.error('❌ Profile fetch error:', error.response?.data || error.message);
//       throw error;
//     }
//   },

//   // Update agent profile
//   async updateProfile(profileData) {
//     try {
      
//       const response = await api.put('/agents/profile', profileData);
//       return response.data;
//     } catch (error) {
//       console.error('❌ Profile update error:', error.response?.data || error.message);
//       throw error;
//     }
//   },

//   // Change password
//   async changePassword(currentPassword, newPassword) {
//     try {
//       console.log('🔑 Changing password...');
      
//       const response = await api.put('/agents/change-password', {
//         currentPassword,
//         newPassword
//       });
      
//       console.log('✅ Password changed successfully');
//       return response.data;
//     } catch (error) {
//       console.error('❌ Password change error:', error.response?.data || error.message);
//       throw error;
//     }
//   },

//   // Get agent dashboard stats
//   async getDashboardStats() {
//     try {
      
//       const response = await api.get('/agents/dashboard');
//       return response.data;
//     } catch (error) {
//       console.error('❌ Dashboard stats error:', error.response?.data || error.message);
//       throw error;
//     }
//   }
// };




// services/agentService.js
import api from '../lib/api'; // adjust path if needed

export const agentService = {
  // Agent login
  async login(agentId, password) {
    try {
      console.log('🔐 Agent login attempt:', { agentId });
      const response = await api.post('/agents/login', { agentId, password });
      console.log('✅ Login response received:', response.status);

      // Expect response.data.token and response.data.agent
      return response.data;
    } catch (error) {
      console.error('❌ Login service error:', error.response?.data || error.message);
      throw error;
    }
  },

  async getProfile() {
    try {
      const response = await api.get('/agents/profile');
      return response.data;
    } catch (error) {
      console.error('❌ Profile fetch error:', error.response?.data || error.message);
      throw error;
    }
  },

  async updateProfile(profileData) {
    try {
      const response = await api.put('/agents/profile', profileData);
      return response.data;
    } catch (error) {
      console.error('❌ Profile update error:', error.response?.data || error.message);
      throw error;
    }
  },

  async changePassword(currentPassword, newPassword) {
    try {
      console.log('🔑 Changing password...');
      const response = await api.put('/agents/change-password', { currentPassword, newPassword });
      console.log('✅ Password changed successfully');
      return response.data;
    } catch (error) {
      console.error('❌ Password change error:', error.response?.data || error.message);
      throw error;
    }
  },

  async getDashboardStats() {
    try {
      const response = await api.get('/agents/dashboard');
      return response.data;
    } catch (error) {
      console.error('❌ Dashboard stats error:', error.response?.data || error.message);
      throw error;
    }
  },
};