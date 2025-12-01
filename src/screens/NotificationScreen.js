// // src/screens/NotificationScreen.js
// import { Ionicons } from '@expo/vector-icons';
// import React, { useContext, useEffect, useMemo, useState } from 'react';
// import {
//   Modal,
//   Pressable,
//   RefreshControl,
//   ScrollView,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from 'react-native';
// import Header from '../components/Header';
// import { toast } from '../components/ToastProvider';
// import { AuthContext } from '../context/AuthContext';
// import { ThemeContext } from '../context/ThemeContext';
// import { notificationsService } from '../services/notificationService';

// const MODAL_THRESHOLD = 120;
// const CARD_TRUNCATE = 100;

// const NotificationScreen = ({ navigation }) => {
//   const { theme } = useContext(ThemeContext);
//   const { user } = useContext(AuthContext);

//   const [refreshing, setRefreshing] = useState(false);
//   const [notifications, setNotifications] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [selectedNotification, setSelectedNotification] = useState(null);
//   const [modalVisible, setModalVisible] = useState(false);
//   const [expandedIds, setExpandedIds] = useState([]);
//   const [selectedTab, setSelectedTab] = useState('all'); // 'all' or 'specific'

//   useEffect(() => {
//     fetchNotifications();
//   }, []);

//   const fetchNotifications = async () => {
//     try {
//       setLoading(true);

//       // Prefer agent code (user.agentId), fallback to user._id
//       const agentIdentifier = user?.agentId || user?._id || null;

//       // This will call /api/notifications?agentId=... when agentIdentifier exists
//       const realNotifications = await notificationsService.fetchUserNotifications(agentIdentifier);

//       // User ke possible IDs jo check karni hain - ALL POSSIBLE ID FIELDS
//       const currentUserIds = [
//         user?._id?.toString(),
//         user?.agentId?.toString(),
//         user?.id?.toString(),
//         agentIdentifier?.toString()
//       ].filter(Boolean);

//       console.log('👤 Current User IDs to check:', currentUserIds);
//       console.log('👤 Current User Object:', user);

//       const formattedNotifications = (realNotifications || []).map(notification => {
//         const targetType = notification.targetType || '';
//         const targetUsers = Array.isArray(notification.targetUsers) ? notification.targetUsers : [];

//         console.log(`🔍 Processing notification: ${notification.title}`, {
//           targetType,
//           targetUsers,
//           targetUsersTypes: targetUsers.map(tu => typeof tu)
//         });

//         // SIMPLE AND EFFECTIVE LOGIC: Check if this notification is specifically for current user
//         let isForUser = false;

//         if (targetType === 'specific') {
//           // Convert all targetUsers to string IDs for comparison
//           const targetUserIds = targetUsers.map(targetUser => {
//             if (typeof targetUser === 'string') {
//               return targetUser.toString();
//             } else if (typeof targetUser === 'object') {
//               return (
//                 targetUser._id?.toString() || 
//                 targetUser.agentId?.toString() || 
//                 targetUser.id?.toString() || 
//                 targetUser.userId?.toString() || 
//                 ''
//               );
//             }
//             return '';
//           }).filter(id => id !== '');

//           console.log(`🎯 Target User IDs for "${notification.title}":`, targetUserIds);

//           // Check if any targetUserId matches any current user ID
//           isForUser = targetUserIds.some(targetUserId => 
//             currentUserIds.some(currentId => currentId === targetUserId)
//           );

//           if (isForUser) {
//             console.log(`✅ MATCH FOUND: Notification "${notification.title}" for user`);
//           } else {
//             console.log(`❌ NO MATCH: Notification "${notification.title}" - Target: ${targetUserIds}, Current: ${currentUserIds}`);
//           }
//         }

//         const isGlobal = targetType === 'all' || targetType === 'agent';

//         return {
//           id: notification._id,
//           title: notification.title || 'Notification',
//           message: notification.message || '',
//           time: formatTime(notification.createdAt),
//           rawTime: notification.createdAt,
//           type: notification.type || 'system',
//           icon: getNotificationIcon(notification.type),
//           targetType,
//           targetUsers,
//           isForUser,
//           isGlobal,
//         };
//       });

//       setNotifications(formattedNotifications);
      
//       // Final summary
//       const specificNotifications = formattedNotifications.filter(n => n.isForUser);
//       console.log('📊 FINAL SUMMARY:', {
//         total: formattedNotifications.length,
//         specific: specificNotifications.length,
//         specificTitles: specificNotifications.map(n => n.title),
//         global: formattedNotifications.filter(n => n.isGlobal).length,
//       });
      
//     } catch (error) {
//       console.error('❌ Error fetching notifications:', error);
//       toast.error('Failed to load notifications');
//       setNotifications([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const formatTime = (dateString) => {
//     if (!dateString) return '';
//     const date = new Date(dateString);
//     const now = new Date();
//     const diffMs = now - date;
//     const diffMins = Math.floor(diffMs / 60000);
//     const diffHours = Math.floor(diffMs / 3600000);
//     const diffDays = Math.floor(diffMs / 86400000);

//     if (diffMins < 1) return 'Just now';
//     if (diffMins < 60) return `${diffMins} minutes ago`;
//     if (diffHours < 24) return `${diffHours} hours ago`;
//     if (diffDays < 7) return `${diffDays} days ago`;
//     return date.toLocaleDateString();
//   };

//   const getNotificationIcon = (type) => {
//     const iconMap = {
//       announcement: 'megaphone-outline',
//       alert: 'warning-outline',
//       update: 'refresh-outline',
//       info: 'information-circle-outline',
//       success: 'checkmark-circle-outline',
//       warning: 'warning-outline',
//       error: 'close-circle-outline',
//     };
//     return iconMap[type] || 'notifications-outline';
//   };

//   const getNotificationColor = (type) => {
//     const colorMap = {
//       announcement: '#9C27B0',
//       alert: '#FF9800',
//       update: '#4CAF50',
//       info: '#2196F3',
//       success: '#4CAF50',
//       warning: '#FF9800',
//       error: '#F44336',
//     };
//     return colorMap[type] || theme.colors.primary;
//   };

//   const onRefresh = async () => {
//     setRefreshing(true);
//     await fetchNotifications();
//     setRefreshing(false);
//   };

//   const toggleExpand = (id) => {
//     setExpandedIds((prev) =>
//       prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
//     );
//   };

//   const handleCardPress = (notification) => {
//     if ((notification.message || '').length <= MODAL_THRESHOLD) {
//       setSelectedNotification(notification);
//       setModalVisible(true);
//     } else {
//       toggleExpand(notification.id);
//     }
//   };

//   // Count logic - SORT BY TARGET TYPE
//   const specificCount = useMemo(() => {
//     return notifications.filter(notification => 
//       notification.targetType === 'specific' && notification.isForUser === true
//     ).length;
//   }, [notifications]);

//   const allCount = useMemo(() => notifications.length, [notifications]);

//   // FILTERED NOTIFICATIONS - SORT BY TARGET TYPE
//   const filteredNotifications = useMemo(() => {
//     let filtered = notifications;
    
//     if (selectedTab === 'specific') {
//       filtered = notifications.filter(notification => 
//         notification.targetType === 'specific' && notification.isForUser === true
//       );
//     }
    
//     // Sort by target type: specific first, then others
//     return filtered.sort((a, b) => {
//       if (a.targetType === 'specific' && b.targetType !== 'specific') return -1;
//       if (a.targetType !== 'specific' && b.targetType === 'specific') return 1;
//       return new Date(b.rawTime) - new Date(a.rawTime); // then by time
//     });
//   }, [notifications, selectedTab]);

//   if (loading) {
//     return (
//       <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
//         <Header title="Notifications" />
//         <View style={styles.loadingContainer}>
//           <Ionicons name="notifications-outline" size={64} color={theme.colors.primary} />
//           <Text style={[styles.loadingText, { color: theme.colors.text }]}>Loading notifications...</Text>
//         </View>
//       </View>
//     );
//   }

//   return (
//     <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
//       <Header title="Notifications" />

//       <View style={styles.content}>

//         <View style={styles.topRow}>
//           <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Notifications</Text>
//         </View>

//         <View style={styles.tabContainer}>
//           <TouchableOpacity
//             style={[styles.tabButton, selectedTab === 'all' && [styles.tabActive, { borderColor: theme.colors.primary }]]}
//             onPress={() => setSelectedTab('all')}
//           >
//             <Text style={[
//               styles.tabText, 
//               { color: theme.colors.text }, 
//               selectedTab === 'all' && [styles.tabTextActive, { color: theme.colors.primary }]
//             ]}>
//               All
//             </Text>
//             <View style={[styles.tabBadge, { backgroundColor: theme.colors.surface }]}> 
//               <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>{allCount}</Text>
//             </View>
//           </TouchableOpacity>         
//         </View>

//         <ScrollView
//           showsVerticalScrollIndicator={false}
//           refreshControl={
//             <RefreshControl
//               refreshing={refreshing}
//               onRefresh={onRefresh}
//               colors={[theme.colors.primary]}
//               tintColor={theme.colors.primary}
//             />
//           }
//         >
//           {filteredNotifications.length === 0 ? (
//             <View style={styles.emptyState}>
//               <Ionicons name="notifications-off-outline" size={64} color={theme.colors.textSecondary} />
//               <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
//                 {selectedTab === 'specific' ? 'No Specific Notifications' : 'No Notifications'}
//               </Text>
//               <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}> 
//                 {user ? "You're all caught up!" : 'Please login to view notifications'}
//               </Text>
//               {selectedTab === 'specific' && (
//                 <Text style={[styles.emptyText, { color: theme.colors.textSecondary, marginTop: 8, fontSize: 12 }]}>
//                   You don't have any notifications specifically sent to you.
//                 </Text>
//               )}
//             </View>
//           ) : (
//             filteredNotifications.map((n) => {
//               const isExpanded = expandedIds.includes(n.id);
//               const displayMessage = isExpanded ? n.message : (n.message || '').slice(0, CARD_TRUNCATE);

//               return (
//                 <TouchableOpacity
//                   key={n.id}
//                   activeOpacity={0.9}
//                   onPress={() => handleCardPress(n)}
//                   style={[
//                     styles.notificationItem,
//                     {
//                       backgroundColor: theme.colors.surface,
//                       borderLeftColor: getNotificationColor(n.type),
//                       borderLeftWidth: n.targetType === 'specific' ? 6 : 4, // Thicker border for specific
//                     },
//                   ]}
//                 >
//                   <View style={styles.notificationIconWrap}>
//                     <View style={[
//                       styles.iconCircle, 
//                       { backgroundColor: `${getNotificationColor(n.type)}22` },
//                       n.targetType === 'specific' && { backgroundColor: `${getNotificationColor(n.type)}33` }
//                     ]}>
//                       <Ionicons name={n.icon} size={18} color={getNotificationColor(n.type)} />
//                     </View>
//                   </View>

//                   <View style={styles.notificationContent}>
//                     <View style={styles.notificationHeaderRow}>
//                       <Text style={[styles.notificationTitle, { color: theme.colors.text }]} numberOfLines={1}>
//                         {n.title}
//                         {n.targetType === 'specific' && (
//                           <Text style={{ color: theme.colors.primary, fontSize: 12 }}> • For You</Text>
//                         )}
//                       </Text>

//                       <View style={styles.rightMeta}>
//                         {!n.read && <View style={[styles.unreadDot, { backgroundColor: theme.colors.primary }]} />}
//                         <Text style={[styles.notificationTime, { color: theme.colors.textSecondary }]}>{n.time}</Text>
//                       </View>
//                     </View>

//                     <View style={styles.metaRow}>
//                       <View style={[
//                         styles.chip, 
//                         { borderColor: theme.colors.divider },
//                         n.targetType === 'specific' && { borderColor: theme.colors.primary }
//                       ]}> 
//                         <Text style={{ 
//                           fontSize: 12, 
//                           color: n.targetType === 'specific' ? theme.colors.primary : theme.colors.textSecondary 
//                         }}>
//                           {n.isForUser ? 'Specific' : (n.isGlobal ? 'Global' : (n.targetType || 'Other'))}
//                         </Text>
//                       </View>
//                     </View>

//                     <Text style={[styles.notificationMessage, { color: theme.colors.textSecondary }]}> 
//                       {displayMessage}{!isExpanded && n.message.length > CARD_TRUNCATE ? '...' : ''}
//                     </Text>

//                     {n.message.length > CARD_TRUNCATE && (
//                       <TouchableOpacity
//                         onPress={(e) => {
//                           e.stopPropagation && e.stopPropagation();
//                           toggleExpand(n.id);
//                         }}
//                         style={styles.readMoreBtn}
//                       >
//                         <Text style={[styles.readMoreText, { color: theme.colors.primary }]}>
//                           {isExpanded ? 'Show less' : 'Read more'}
//                         </Text>
//                       </TouchableOpacity>
//                     )}
//                   </View>
//                 </TouchableOpacity>
//               );
//             })
//           )}
//         </ScrollView>
//       </View>

//       {/* Modal */}
//       <Modal visible={modalVisible} animationType="slide" transparent={true}>
//         <View style={styles.modalOverlay}>
//           <View style={[styles.modalContainer, { backgroundColor: theme.colors.surface }]}>
//             {selectedNotification && (
//               <>
//                 <View style={styles.modalHeader}>
//                   <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
//                     {selectedNotification.title}
//                     {selectedNotification.targetType === 'specific' && (
//                       <Text style={{ color: theme.colors.primary, fontSize: 14 }}> • For You</Text>
//                     )}
//                   </Text>
//                   <Pressable onPress={() => setModalVisible(false)}>
//                     <Ionicons name="close-circle" size={28} color={theme.colors.primary} />
//                   </Pressable>
//                 </View>

//                 <ScrollView style={styles.modalBody}>
//                   <Text style={[styles.modalMessage, { color: theme.colors.text }]}>
//                     {selectedNotification.message}
//                   </Text>

//                   <View style={[styles.chip, { borderColor: theme.colors.divider, alignSelf: 'flex-start', marginTop: 12 }]}> 
//                     <Text style={{ fontSize: 12, color: theme.colors.textSecondary }}>
//                       {selectedNotification.isForUser ? 'Specific' : (selectedNotification.isGlobal ? 'Global' : (selectedNotification.targetType || 'Other'))}
//                     </Text>
//                   </View>

//                   <Text style={[styles.modalTime, { color: theme.colors.textSecondary }]}>
//                     {selectedNotification.time}
//                   </Text>
//                 </ScrollView>
//               </>
//             )}
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// };

// // Styles remain the same...
// const styles = StyleSheet.create({
//   container: { flex: 1 },
//   content: { flex: 1, padding: 16 },
//   topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
//   sectionTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 8 },

//   tabContainer: { flexDirection: 'row', gap: 12, marginBottom: 12 },
//   tabButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 8,
//     paddingHorizontal: 12,
//     borderRadius: 999,
//     borderWidth: 1,
//     borderColor: 'transparent',
//     marginRight: 8,
//   },
//   tabActive: { borderColor: '#ddd' },
//   tabText: { fontSize: 14, fontWeight: '600', marginRight: 8 },
//   tabTextActive: { color: '#000' },
//   tabBadge: { minWidth: 28, paddingHorizontal: 6, paddingVertical: 4, borderRadius: 8, alignItems: 'center' },

//   notificationItem: {
//     flexDirection: 'row',
//     padding: 14,
//     marginBottom: 12,
//     borderRadius: 12,
//     borderLeftWidth: 4,
//     elevation: 3,
//     shadowColor: '#000',
//     shadowOpacity: 0.03,
//     shadowRadius: 6,
//   },
//   notificationIconWrap: { marginRight: 12, justifyContent: 'center' },
//   iconCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
//   notificationContent: { flex: 1 },
//   notificationHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
//   notificationTitle: { fontSize: 16, fontWeight: '600', flexShrink: 1 },
//   rightMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
//   metaRow: { flexDirection: 'row', marginTop: 6, alignItems: 'center' },
//   chip: { borderWidth: 1, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, marginRight: 8 },

//   notificationMessage: { fontSize: 14, marginTop: 8, lineHeight: 20 },
//   readMoreBtn: { marginTop: 6 },
//   readMoreText: { fontSize: 13, fontWeight: '600' },
//   notificationTime: { fontSize: 12, opacity: 0.7 },
//   unreadDot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },

//   emptyState: { alignItems: 'center', paddingVertical: 80 },
//   emptyTitle: { fontSize: 20, fontWeight: 'bold', marginTop: 16 },
//   emptyText: { fontSize: 14, textAlign: 'center', marginTop: 8 },
//   loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
//   loadingText: { marginTop: 12, fontSize: 16 },

//   modalOverlay: {
//     flex: 1,
//     justifyContent: 'center',
//     backgroundColor: 'rgba(0,0,0,0.6)',
//     padding: 20,
//   },
//   modalContainer: {
//     borderRadius: 16,
//     padding: 20,
//     maxHeight: '80%',
//   },
//   modalHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
//   modalTitle: { fontSize: 20, fontWeight: '700' },
//   modalBody: { marginTop: 12 },
//   modalMessage: { fontSize: 16, lineHeight: 24 },
//   modalTime: { fontSize: 12, marginTop: 12 },
// });

// export default NotificationScreen;




// src/screens/NotificationScreen.js
import { Ionicons } from '@expo/vector-icons';
import React, { useContext, useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Header from '../components/Header';
import { toast } from '../components/ToastProvider';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import { notificationsService } from '../services/notificationService';

const MODAL_THRESHOLD = 120;
const CARD_TRUNCATE = 100;

const NotificationScreen = ({ navigation }) => {
  const { theme } = useContext(ThemeContext);
  const { user } = useContext(AuthContext);

  const [refreshing, setRefreshing] = useState(false);
  const [allNotifications, setAllNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [expandedIds, setExpandedIds] = useState([]);
  const [selectedTab, setSelectedTab] = useState('recent'); // 'recent' or 'all'

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);

      const agentIdentifier = user?.agentId || user?._id || null;
      const realNotifications = await notificationsService.fetchUserNotifications(agentIdentifier);

      const currentUserIds = [
        user?._id?.toString(),
        user?.agentId?.toString(),
        user?.id?.toString(),
        agentIdentifier?.toString()
      ].filter(Boolean);

      const formattedNotifications = (realNotifications || []).map(notification => {
        const targetType = notification.targetType || '';
        const targetUsers = Array.isArray(notification.targetUsers) ? notification.targetUsers : [];

        let isForUser = false;

        if (targetType === 'specific') {
          const targetUserIds = targetUsers.map(targetUser => {
            if (typeof targetUser === 'string') {
              return targetUser.toString();
            } else if (typeof targetUser === 'object') {
              return (
                targetUser._id?.toString() || 
                targetUser.agentId?.toString() || 
                targetUser.id?.toString() || 
                targetUser.userId?.toString() || 
                ''
              );
            }
            return '';
          }).filter(id => id !== '');

          isForUser = targetUserIds.some(targetUserId => 
            currentUserIds.some(currentId => currentId === targetUserId)
          );
        }

        const isGlobal = targetType === 'all' || targetType === 'agent';

        return {
          id: notification._id,
          title: notification.title || 'Notification',
          message: notification.message || '',
          time: formatTime(notification.createdAt),
          rawTime: notification.createdAt,
          type: notification.type || 'system',
          icon: getNotificationIcon(notification.type),
          targetType,
          targetUsers,
          isForUser,
          isGlobal,
        };
      });

      setAllNotifications(formattedNotifications);
      
    } catch (error) {
      console.error('❌ Error fetching notifications:', error);
      toast.error('Failed to load notifications');
      setAllNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getNotificationIcon = (type) => {
    const iconMap = {
      announcement: 'megaphone-outline',
      alert: 'warning-outline',
      update: 'refresh-outline',
      info: 'information-circle-outline',
      success: 'checkmark-circle-outline',
      warning: 'warning-outline',
      error: 'close-circle-outline',
    };
    return iconMap[type] || 'notifications-outline';
  };

  const getNotificationColor = (type) => {
    const colorMap = {
      announcement: '#9C27B0',
      alert: '#FF9800',
      update: '#4CAF50',
      info: '#2196F3',
      success: '#4CAF50',
      warning: '#FF9800',
      error: '#F44336',
    };
    return colorMap[type] || theme.colors.primary;
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchNotifications();
    setRefreshing(false);
  };

  const toggleExpand = (id) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCardPress = (notification) => {
    if ((notification.message || '').length <= MODAL_THRESHOLD) {
      setSelectedNotification(notification);
      setModalVisible(true);
    } else {
      toggleExpand(notification.id);
    }
  };

  // TIME-BASED FILTERING - Last 3 days only for "Recent" tab
  const recentNotifications = useMemo(() => {
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    
    return allNotifications.filter(notification => {
      const notificationDate = new Date(notification.rawTime);
      return notificationDate >= threeDaysAgo;
    }).sort((a, b) => new Date(b.rawTime) - new Date(a.rawTime));
  }, [allNotifications]);

  const allTimeNotifications = useMemo(() => {
    return [...allNotifications].sort((a, b) => new Date(b.rawTime) - new Date(a.rawTime));
  }, [allNotifications]);

  // Count for tabs
  const recentCount = recentNotifications.length;
  const allCount = allTimeNotifications.length;

  // Current filtered notifications based on selected tab
  const filteredNotifications = selectedTab === 'recent' ? recentNotifications : allTimeNotifications;

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Header title="Notifications" />
        <View style={styles.loadingContainer}>
          <Ionicons name="notifications-outline" size={64} color={theme.colors.primary} />
          <Text style={[styles.loadingText, { color: theme.colors.text }]}>Loading notifications...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Header title="Notifications" />

      <View style={styles.content}>

        <View style={styles.topRow}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Notifications</Text>
        </View>

        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tabButton, selectedTab === 'recent' && [styles.tabActive, { borderColor: theme.colors.primary }]]}
            onPress={() => setSelectedTab('recent')}
          >
            <Text style={[
              styles.tabText, 
              { color: theme.colors.text }, 
              selectedTab === 'recent' && [styles.tabTextActive, { color: theme.colors.primary }]
            ]}>
              Recent
            </Text>
            <View style={[styles.tabBadge, { backgroundColor: theme.colors.surface }]}> 
              <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>{recentCount}</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabButton, selectedTab === 'all' && [styles.tabActive, { borderColor: theme.colors.primary }]]}
            onPress={() => setSelectedTab('all')}
          >
            <Text style={[
              styles.tabText, 
              { color: theme.colors.text }, 
              selectedTab === 'all' && [styles.tabTextActive, { color: theme.colors.primary }]
            ]}>
              All
            </Text>
            <View style={[styles.tabBadge, { backgroundColor: theme.colors.surface }]}> 
              <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>{allCount}</Text>
            </View>
          </TouchableOpacity>         
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[theme.colors.primary]}
              tintColor={theme.colors.primary}
            />
          }
        >
          {filteredNotifications.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="notifications-off-outline" size={64} color={theme.colors.textSecondary} />
              <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
                {selectedTab === 'recent' ? 'No Recent Notifications' : 'No Notifications'}
              </Text>
              <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}> 
                {selectedTab === 'recent' 
                  ? 'No notifications from the last 3 days' 
                  : 'You\'re all caught up!'}
              </Text>
            </View>
          ) : (
            filteredNotifications.map((n) => {
              const isExpanded = expandedIds.includes(n.id);
              const displayMessage = isExpanded ? n.message : (n.message || '').slice(0, CARD_TRUNCATE);

              return (
                <TouchableOpacity
                  key={n.id}
                  activeOpacity={0.9}
                  onPress={() => handleCardPress(n)}
                  style={[
                    styles.notificationItem,
                    {
                      backgroundColor: theme.colors.surface,
                      borderLeftColor: getNotificationColor(n.type),
                    },
                  ]}
                >
                  <View style={styles.notificationIconWrap}>
                    <View style={[
                      styles.iconCircle, 
                      { backgroundColor: `${getNotificationColor(n.type)}22` },
                    ]}>
                      <Ionicons name={n.icon} size={18} color={getNotificationColor(n.type)} />
                    </View>
                  </View>

                  <View style={styles.notificationContent}>
                    <View style={styles.notificationHeaderRow}>
                      <Text style={[styles.notificationTitle, { color: theme.colors.text }]} numberOfLines={1}>
                        {n.title}
                      </Text>

                      <View style={styles.rightMeta}>
                        <Text style={[styles.notificationTime, { color: theme.colors.textSecondary }]}>{n.time}</Text>
                      </View>
                    </View>

                    <Text style={[styles.notificationMessage, { color: theme.colors.textSecondary }]}> 
                      {displayMessage}{!isExpanded && n.message.length > CARD_TRUNCATE ? '...' : ''}
                    </Text>

                    {n.message.length > CARD_TRUNCATE && (
                      <TouchableOpacity
                        onPress={(e) => {
                          e.stopPropagation && e.stopPropagation();
                          toggleExpand(n.id);
                        }}
                        style={styles.readMoreBtn}
                      >
                        <Text style={[styles.readMoreText, { color: theme.colors.primary }]}>
                          {isExpanded ? 'Show less' : 'Read more'}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </ScrollView>
      </View>

      {/* Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { backgroundColor: theme.colors.surface }]}>
            {selectedNotification && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
                    {selectedNotification.title}
                  </Text>
                  <Pressable onPress={() => setModalVisible(false)}>
                    <Ionicons name="close-circle" size={28} color={theme.colors.primary} />
                  </Pressable>
                </View>

                <ScrollView style={styles.modalBody}>
                  <Text style={[styles.modalMessage, { color: theme.colors.text }]}>
                    {selectedNotification.message}
                  </Text>

                  <Text style={[styles.modalTime, { color: theme.colors.textSecondary }]}>
                    {selectedNotification.time}
                  </Text>
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 16 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 8 },

  tabContainer: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'transparent',
    marginRight: 8,
  },
  tabActive: { borderColor: '#ddd' },
  tabText: { fontSize: 14, fontWeight: '600', marginRight: 8 },
  tabTextActive: { color: '#000' },
  tabBadge: { minWidth: 28, paddingHorizontal: 6, paddingVertical: 4, borderRadius: 8, alignItems: 'center' },

  notificationItem: {
    flexDirection: 'row',
    padding: 14,
    marginBottom: 12,
    borderRadius: 12,
    borderLeftWidth: 4,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
  },
  notificationIconWrap: { marginRight: 12, justifyContent: 'center' },
  iconCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  notificationContent: { flex: 1 },
  notificationHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  notificationTitle: { fontSize: 16, fontWeight: '600', flexShrink: 1 },
  rightMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  notificationMessage: { fontSize: 14, marginTop: 8, lineHeight: 20 },
  readMoreBtn: { marginTop: 6 },
  readMoreText: { fontSize: 13, fontWeight: '600' },
  notificationTime: { fontSize: 12, opacity: 0.7 },

  emptyState: { alignItems: 'center', paddingVertical: 80 },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', marginTop: 16 },
  emptyText: { fontSize: 14, textAlign: 'center', marginTop: 8 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, fontSize: 16 },

  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: 20,
  },
  modalContainer: {
    borderRadius: 16,
    padding: 20,
    maxHeight: '80%',
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  modalTitle: { fontSize: 20, fontWeight: '700' },
  modalBody: { marginTop: 12 },
  modalMessage: { fontSize: 16, lineHeight: 24 },
  modalTime: { fontSize: 12, marginTop: 12 },
});

export default NotificationScreen;