// // src/components/Header.js 
// import { useContext } from 'react';
// import { StyleSheet, Text, View, TouchableOpacity, Image } from 'react-native';
// import { Ionicons } from '@expo/vector-icons';
// import { ThemeContext } from '../context/ThemeContext';
// import { useNavigation } from '@react-navigation/native';

// const Header = ({ 
//   title, 
//   style, 
//   showNotification = true, 
//   showSettings = true,
//   notificationCount = 0 
// }) => {
//   const { theme } = useContext(ThemeContext);
//   const navigation = useNavigation();

//   const handleNotificationPress = () => {
//     navigation.navigate('Notifications');
//   };

//   const handleSettingsPress = () => {
//     // Settings screen navigate karo
//     navigation.navigate('Settings');
//   };

//   return (
//     <View style={[styles.header, { backgroundColor: theme.colors.primary }, style]}>
//       {/* Left Side - Logo and Title */}
//       <View style={styles.leftContainer}>
//         <Image 
//           source={theme.images.logoSmall || theme.images.logo}
//           style={styles.logo}
//           resizeMode="contain"
//         />
//         <Text style={[styles.title, { color: theme.colors.surface }]}>{title}</Text>
//       </View>

//       {/* Right Side - Icons */}
//       <View style={styles.rightContainer}>
//         {/* Settings Icon */}
//         {showSettings && (
//           <TouchableOpacity 
//             style={styles.iconButton}
//             onPress={handleSettingsPress}
//             activeOpacity={0.7}
//           >
//             <Ionicons 
//               name="settings-outline" 
//               size={22} 
//               color={theme.colors.surface} 
//             />
//           </TouchableOpacity>
//         )}

//         {/* Notification Icon */}
//         {showNotification && (
//           <TouchableOpacity 
//             style={styles.iconButton}
//             onPress={handleNotificationPress}
//             activeOpacity={0.7}
//           >
//             <Ionicons 
//               name="notifications-outline" 
//               size={22} 
//               color={theme.colors.surface} 
//             />
            
//             {/* Show badge only if there are notifications */}
//             {notificationCount > 0 && (
//               <View style={[styles.badge, { backgroundColor: theme.colors.error || '#FF3B30' }]}>
//                 <Text style={styles.badgeText}>
//                   {notificationCount > 9 ? '9+' : notificationCount}
//                 </Text>
//               </View>
//             )}
//           </TouchableOpacity>
//         )}
//       </View>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   header: {
//     paddingTop: 50, // Status bar height
//     paddingBottom: 16,
//     paddingHorizontal: 20,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     shadowColor: '#000',
//     shadowOffset: {
//       width: 0,
//       height: 2,
//     },
//     shadowOpacity: 0.1,
//     shadowRadius: 3.84,
//     elevation: 5,
//   },
//   leftContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     flex: 1,
//   },
//   logo: {
//     width: 50,
//     height: 50,
//     borderRadius: 6,
//     marginRight: 12,
//   },
//   title: {
//     fontSize: 20,
//     fontWeight: 'bold',
//     flexShrink: 1,
//   },
//   rightContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   iconButton: {
//     padding: 8,
//     borderRadius: 20,
//     position: 'relative',
//     marginLeft: 8,
//   },
//   badge: {
//     position: 'absolute',
//     top: 4,
//     right: 4,
//     minWidth: 18,
//     height: 18,
//     borderRadius: 9,
//     justifyContent: 'center',
//     alignItems: 'center',
//     paddingHorizontal: 4,
//   },
//   badgeText: {
//     color: '#FFFFFF',
//     fontSize: 10,
//     fontWeight: 'bold',
//   },
// });

// export default Header;





// src/components/Header.js 
import { useContext, useEffect, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../context/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import { notificationsService } from '../services/notificationService';
import { AuthContext } from '../context/AuthContext';

const Header = ({ 
  title, 
  style, 
  showNotification = true, 
  showSettings = true
}) => {
  const { theme } = useContext(ThemeContext);
  const { user } = useContext(AuthContext);
  const navigation = useNavigation();
  
  const [notificationCount, setNotificationCount] = useState(0);

  useEffect(() => {
    if (showNotification && user) {
      fetchRecentNotificationsCount();
    }
  }, [user, showNotification]);

  const fetchRecentNotificationsCount = async () => {
    try {
      const agentIdentifier = user?.agentId || user?._id || null;
      const notifications = await notificationsService.fetchUserNotifications(agentIdentifier);
      
      // Filter notifications from last 3 days only
      const threeDaysAgo = new Date();
      threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
      
      const recentNotifications = notifications.filter(notification => {
        const notificationDate = new Date(notification.createdAt);
        return notificationDate >= threeDaysAgo;
      });

      setNotificationCount(recentNotifications.length);
      
    } catch (error) {
      console.error('❌ Error fetching notification count:', error);
      setNotificationCount(0);
    }
  };

  const handleNotificationPress = () => {
    navigation.navigate('Notifications');
    // Refresh count when navigating to notifications
    setTimeout(() => fetchRecentNotificationsCount(), 1000);
  };

  const handleSettingsPress = () => {
    navigation.navigate('Settings');
  };

  return (
    <View style={[styles.header, { backgroundColor: theme.colors.primary }, style]}>
      {/* Left Side - Logo and Title */}
      <View style={styles.leftContainer}>
        <Image 
          source={theme.images.logoSmall || theme.images.logo}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={[styles.title, { color: theme.colors.surface }]}>{title}</Text>
      </View>

      {/* Right Side - Icons */}
      <View style={styles.rightContainer}>
        {/* Settings Icon */}
        {showSettings && (
          <TouchableOpacity 
            style={styles.iconButton}
            onPress={handleSettingsPress}
            activeOpacity={0.7}
          >
            <Ionicons 
              name="settings-outline" 
              size={22} 
              color={theme.colors.surface} 
            />
          </TouchableOpacity>
        )}

        {/* Notification Icon */}
        {showNotification && (
          <TouchableOpacity 
            style={styles.iconButton}
            onPress={handleNotificationPress}
            activeOpacity={0.7}
          >
            <Ionicons 
              name="notifications-outline" 
              size={22} 
              color={theme.colors.surface} 
            />
            
            {/* Show badge only for recent notifications (last 3 days) */}
            {notificationCount > 0 && (
              <View style={[styles.badge, { backgroundColor: theme.colors.error || '#FF3B30' }]}>
                <Text style={styles.badgeText}>
                  {notificationCount > 9 ? '9+' : notificationCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  leftContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  logo: {
    width: 50,
    height: 50,
    borderRadius: 6,
    marginRight: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    flexShrink: 1,
  },
  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    padding: 8,
    borderRadius: 20,
    position: 'relative',
    marginLeft: 8,
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
});

export default Header;