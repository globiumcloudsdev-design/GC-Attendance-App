// // screens/AttendanceScreen.js
// import { useContext, useEffect, useState } from 'react';
// import {
//   ActivityIndicator,
//   RefreshControl,
//   ScrollView,
//   StyleSheet,
//   Text,
//   View
// } from 'react-native';
// import AppButton from '../components/AppButton';
// import Header from '../components/Header';
// import { toast } from '../components/ToastProvider';
// import { AuthContext } from '../context/AuthContext';
// import { useOfficeLocation } from '../context/LocationContext';
// import { ThemeContext } from '../context/ThemeContext';
// import { attendanceService } from '../services/attendanceService';
// import { leaveService } from '../services/leaveService';
// import { setupNotifications, startBackgroundLocation, stopBackgroundLocation } from '../utils/backgroundLocation';
// import { getCurrentLocation, getDistance } from '../utils/locationUtils';

// // Components
// import AttendanceFilter from '../components/AttendanceFilter';
// import AttendanceSummary from '../components/AttendanceSummary';
// import GlobalModal from '../components/GlobalModal';
// import LeaveRequestModal from '../components/LeaveRequestModal';
// import LeaveRequestsList from '../components/LeaveRequestsList';
// import LocationStatusCard from '../components/LocationStatusCard';
// import TodayDetailsCard from '../components/TodayDetailsCard';
// import TodayStatusCard from '../components/TodayStatusCard';

// const AttendanceScreen = () => {
//   const { theme } = useContext(ThemeContext);
//   const { user, refreshUserData } = useContext(AuthContext);
//   const { officeLocation, checkRadius } = useOfficeLocation();

//   const [todayAttendance, setTodayAttendance] = useState(null);
//   const [todayLeave, setTodayLeave] = useState(null);
//   const [distance, setDistance] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [checking, setChecking] = useState(false);
//   const [refreshing, setRefreshing] = useState(false);
//   const [agentShift, setAgentShift] = useState(null);
//   const [workingTime, setWorkingTime] = useState('00:00');
//   const [monthlySummary, setMonthlySummary] = useState(null);
//   const [showLeaveModal, setShowLeaveModal] = useState(false);
//   const [filterModalVisible, setFilterModalVisible] = useState(false);
//   const [currentFilter, setCurrentFilter] = useState({
//     year: new Date().getFullYear(),
//     month: new Date().getMonth() + 1
//   });
//   const [filteredSummary, setFilteredSummary] = useState(null);
//   const [showLeaveRequests, setShowLeaveRequests] = useState(false);
//   const [activeLeaveModalVisible, setActiveLeaveModalVisible] = useState(false);
//   const [activeLeaveDetails, setActiveLeaveDetails] = useState(null);

//   useEffect(() => {
//     loadInitialData();
//     setupNotifications();
//   }, [user]);

//   useEffect(() => {
//     let interval;
//     if (todayAttendance && !todayAttendance.checkOutTime) {
//       interval = setInterval(updateWorkingTime, 60000);
//     }
//     return () => clearInterval(interval);
//   }, [todayAttendance]);

//   // Load all initial data
//   const loadInitialData = async () => {
//     try {
//       setLoading(true);
//       await Promise.all([
//         loadAgentShift(),
//         loadTodayStatus(),
//         checkLocation(),
//         loadMonthlySummary(),
//         loadTodayLeave() // ✅ load today's leave
//       ]);
//     } catch (error) {
//       console.error('Error loading initial data:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const loadAgentShift = async () => {
//     try {
//       if (user?.shift) {
//         setAgentShift(user.shift);
//       } else {
//         const freshUser = await refreshUserData();
//         setAgentShift(freshUser.shift);
//       }
//     } catch (error) {
//       console.error('Error loading agent shift:', error);
//     }
//   };

//   const loadTodayStatus = async () => {
//     try {
//       let status = await attendanceService.getTodayStatus();
//       if (!status) status = await attendanceService.getTodaysAttendance();
//       setTodayAttendance(status);
//       if (status && !status.checkOutTime) updateWorkingTime();
//     } catch (error) {
//       console.error('Error loading today status:', error);
//       setTodayAttendance(null);
//     }
//   };

//   const loadMonthlySummary = async (year = null, month = null) => {
//     try {
//       const filterYear = year || currentFilter.year;
//       const filterMonth = month || currentFilter.month;
//       const summary = await attendanceService.getMonthlySummary(filterMonth, filterYear);
//       setFilteredSummary(summary);
//       setMonthlySummary(summary);
//     } catch (error) {
//       console.error('Error loading monthly summary:', error);
//     }
//   };

//   const loadTodayLeave = async () => {
//     try {
//       const leaves = await leaveService.getMyLeaves('agent');
//       const today = new Date();
//       const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
//       const todayEnd = new Date(todayStart);
//       todayEnd.setDate(todayEnd.getDate() + 1);

//       const approvedLeave = leaves.find(leave => {
//         const leaveStart = new Date(leave.startDate);
//         const leaveEnd = new Date(leave.endDate);
//         return leave.status === 'approved' && leaveStart <= todayEnd && leaveEnd >= todayStart;
//       });

//       setTodayLeave(approvedLeave || null);
//     } catch (error) {
//       console.error("Error loading today's leave:", error);
//       setTodayLeave(null);
//     }
//   };

//   // Check if agent has any active/approved leaves
//   const checkActiveLeaves = async () => {
//     try {
//       const leaves = await leaveService.getMyLeaves('agent');
//       const today = new Date();
      
//       // Find any approved leave that is currently active or will be active in future
//       const activeOrFutureLeave = leaves.find(leave => {
//         const leaveEnd = new Date(leave.endDate);
//         return leave.status === 'approved' && leaveEnd >= today;
//       });

//       return activeOrFutureLeave;
//     } catch (error) {
//       console.error("Error checking active leaves:", error);
//       return null;
//     }
//   };

//   // Handle leave request button click
//   const handleLeaveRequestClick = async () => {
//     const activeLeave = await checkActiveLeaves();
    
//     if (activeLeave) {
//       setActiveLeaveDetails(activeLeave);
//       setActiveLeaveModalVisible(true);
//     } else {
//       setShowLeaveModal(true);
//     }
//   };

//   const updateWorkingTime = () => {
//     if (!todayAttendance || !todayAttendance.checkInTime) return;
//     const checkInTime = new Date(todayAttendance.checkInTime);
//     const diffMs = new Date() - checkInTime;
//     const hours = Math.floor(diffMs / (1000 * 60 * 60));
//     const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
//     setWorkingTime(`${hours.toString().padStart(2,'0')}:${minutes.toString().padStart(2,'0')}`);
//   };

//   const checkLocation = async () => {
//     try {
//       const location = await getCurrentLocation();
//       const dist = getDistance(location.latitude, location.longitude, officeLocation.latitude, officeLocation.longitude);
//       setDistance(dist);
//     } catch (error) {
//       console.error('Error fetching distance:', error);
//       setDistance(null);
//     }
//   };

//   const onRefresh = async () => {
//     setRefreshing(true);
//     try {
//       await Promise.all([
//         refreshUserData().then(freshUser => setAgentShift(freshUser.shift)),
//         loadTodayStatus(),
//         checkLocation(),
//         loadMonthlySummary(),
//         loadTodayLeave()
//       ]);
//     } catch (error) {
//       console.error('Error refreshing data:', error);
//     } finally {
//       setRefreshing(false);
//     }
//   };

//   const handleCheckIn = async () => {
//   if (!agentShift) return toast.error('No shift assigned.');
//   if (todayLeave) return toast.info('You have an approved leave today.');
//   if (distance === null || distance > checkRadius) return toast.error(`You must be within ${checkRadius} meters to check in.`);

//     try {
//       setChecking(true);
//       const location = await getCurrentLocation();
//       const result = await attendanceService.checkIn({
//         shiftId: agentShift._id,
//         location: { lat: location.latitude, lng: location.longitude },
//         userType: 'agent'
//       });

//       if (result.success) {
//         toast.success('Checked in successfully!');
//         await loadTodayStatus();
//         await loadMonthlySummary();
//         await startBackgroundLocation();
//       } else {
//         toast.error(result.message || 'Unable to check in');
//       }
//     } catch (error) {
//       console.error('Check-in error:', error);
//       toast.error(error.message || 'Check-in failed');
//     } finally { setChecking(false); }
//   };

//   const handleCheckOut = async () => {
//   if (!todayAttendance) return toast.error('No check-in found today.');
//   if (todayLeave) return toast.info('You have an approved leave today.');
//   if (distance === null || distance > checkRadius) return toast.error(`You must be within ${checkRadius} meters to check out.`);

//     try {
//       setChecking(true);
//       const location = await getCurrentLocation();
//       const result = await attendanceService.checkOut({
//         attendanceId: todayAttendance._id,
//         location: { lat: location.latitude, lng: location.longitude },
//         userType: 'agent'
//       });

//       if (result.success) {
//         toast.success('Checked out successfully!');
//         await loadTodayStatus();
//         await loadMonthlySummary();
//         await stopBackgroundLocation();
//       } else {
//         toast.error(result.message || 'Unable to check out');
//       }
//     } catch (error) {
//       console.error('Check-out error:', error);
//       toast.error(error.message || 'Check-out failed');
//     } finally { setChecking(false); }
//   };

//   const canCheckIn = () => !todayAttendance && !todayLeave && distance !== null && distance <= checkRadius && agentShift && !checking;
//   const canCheckOut = () => todayAttendance && !todayAttendance.checkOutTime && !todayLeave && distance !== null && distance <= checkRadius && !checking;

//   const handleLeaveSubmit = async (formData) => {
//     try {
//       const response = await leaveService.requestLeave({ ...formData, userType: 'agent' });
//       if (response.success) {
//         toast.success('Leave request submitted successfully!');
//         setShowLeaveModal(false);
//         await loadTodayLeave();
//       } else {
//         toast.error(response.message || 'Something went wrong.');
//       }
//     } catch (error) {
//       console.error("Leave submit error:", error);
//       toast.error(error.message || 'Failed to submit leave request');
//     }
//   };

//   const handleFilterApply = (filter) => {
//     setCurrentFilter(filter);
//     loadMonthlySummary(filter.year, filter.month);
//   };

//   const getMonthName = (monthNumber) => {
//     const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
//     return months[monthNumber-1] || '';
//   };

//   if (loading && !refreshing) {
//     return (
//       <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
//         <Header title="Attendance" />
//         <View style={styles.loadingContainer}>
//           <ActivityIndicator size="large" color={theme.colors.primary} />
//           <Text style={[styles.loadingText, { color: theme.colors.text }]}>Loading attendance data...</Text>
//         </View>
//       </View>
//     );
//   }

//   return (
//     <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
//       <Header title="Attendance" />

//       {/* Top Buttons */}
//       <View style={styles.topSection}>
//         <AppButton
//           title={`📅 ${getMonthName(currentFilter.month)} ${currentFilter.year}`}
//           onPress={() => setFilterModalVisible(true)}
//           style={styles.filterButton}
//         />
//         <View style={styles.actionButtons}>
//           <AppButton title="Request Leave" onPress={handleLeaveRequestClick} style={styles.leaveButton}/>
//           <AppButton title={showLeaveRequests ? "Hide Leaves" : "My Leaves"} onPress={() => setShowLeaveRequests(!showLeaveRequests)} style={styles.leavesButton}/>
//         </View>
//       </View>

//       <ScrollView
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.colors.primary]} tintColor={theme.colors.primary}/>}
//         style={styles.scrollView} contentContainerStyle={styles.scrollContent}>

//         {/* Leave Request Modal */}
//         <LeaveRequestModal visible={showLeaveModal} onClose={() => setShowLeaveModal(false)} onSubmit={handleLeaveSubmit}/>

//         {/* Leave Requests List */}
//         {showLeaveRequests && <LeaveRequestsList />}

//         {/* Show Today's Leave if exists */}
//         {todayLeave && (
//           <View style={{ padding:16, backgroundColor:'#FFEBEE', borderRadius:12, marginBottom:10 }}>
//             <Text style={{ color:'#D32F2F', fontWeight:'bold' }}>
//               You have an approved leave today ({todayLeave.leaveType})
//             </Text>
//             <Text style={{ color:'#D32F2F' }}>
//               From {new Date(todayLeave.startDate).toLocaleDateString()} to {new Date(todayLeave.endDate).toLocaleDateString()}
//             </Text>
//           </View>
//         )}

//         {/* Check In/Out Button */}
//         <View style={styles.checkButtonContainer}>
//           {!todayAttendance ? (
//             <AppButton
//               title={checking ? "Checking In..." : "Check In Now"}
//               onPress={handleCheckIn}
//               disabled={!canCheckIn()}
//               style={[styles.checkButton, !canCheckIn() && styles.disabledButton]}
//             />
//           ) : !todayAttendance.checkOutTime ? (
//             <AppButton
//               title={checking ? "Checking Out..." : "Check Out Now"}
//               onPress={handleCheckOut}
//               disabled={!canCheckOut()}
//               style={[styles.checkButton, styles.checkOutButton, !canCheckOut() && styles.disabledButton]}
//             />
//           ) : (
//             <View style={[styles.completedCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
//               <Text style={[styles.completedText, { color: theme.colors.text }]}>Today's attendance completed</Text>
//               <View style={styles.completedTimes}>
//                 <Text style={[styles.completedTime, { color: theme.colors.textSecondary }]}>Check-in: {formatTime(todayAttendance.checkInTime)}</Text>
//                 <Text style={[styles.completedTime, { color: theme.colors.textSecondary }]}>Check-out: {formatTime(todayAttendance.checkOutTime)}</Text>
//               </View>
//             </View>
//           )}
//         </View>

//         {/* Monthly Summary */}
//         {filteredSummary && <AttendanceSummary monthlySummary={filteredSummary} filter={currentFilter}/>}

//         {/* Today's Status */}
//         <TodayStatusCard todayAttendance={todayAttendance} agentShift={agentShift} workingTime={workingTime}/>

//         {/* Today's Details */}
//         {todayAttendance && <TodayDetailsCard todayAttendance={todayAttendance}/>}

//         {/* Location Status */}
//         <LocationStatusCard distance={distance} checkRadius={checkRadius} loading={loading}/>
//       </ScrollView>

//       {/* Filter Modal */}
//       <AttendanceFilter visible={filterModalVisible} onClose={() => setFilterModalVisible(false)} onApply={handleFilterApply} currentFilter={currentFilter}/>
      
//       {/* Active Leave Warning Modal */}
//       <GlobalModal
//         visible={activeLeaveModalVisible}
//         onClose={() => {
//           setActiveLeaveModalVisible(false);
//           setActiveLeaveDetails(null);
//         }}
//         title="Active Leave Found"
//         message={
//           activeLeaveDetails
//             ? `You already have an approved leave from ${new Date(activeLeaveDetails.startDate).toLocaleDateString('en-PK')} to ${new Date(activeLeaveDetails.endDate).toLocaleDateString('en-PK')}.\n\nLeave Type: ${activeLeaveDetails.leaveType}\nReason: ${activeLeaveDetails.reason}\n\nYou cannot request another leave until your current leave ends.`
//             : 'You have an active approved leave. Please wait until it ends before requesting another leave.'
//         }
//         icon="🚫"
//         type="warning"
//         buttons={[
//           {
//             text: 'View My Leaves',
//             icon: '📋',
//             color: '#2196F3',
//             onPress: () => {
//               setShowLeaveRequests(true);
//             },
//           },
//           {
//             text: 'OK, Got It',
//             icon: '✅',
//             color: '#FF9800',
//             onPress: () => {},
//           },
//         ]}
//       />
//     </View>
//   );
// };

// const formatTime = (dateString) => {
//   if (!dateString) return '--:--';
//   return new Date(dateString).toLocaleTimeString('en-PK', { hour:'2-digit', minute:'2-digit', hour12:true, timeZone:'Asia/Karachi' });
// };

// export default AttendanceScreen;

// const styles = StyleSheet.create({
//   container:{flex:1},
//   scrollView:{flex:1},
//   scrollContent:{padding:16,paddingBottom:20},
//   topSection:{paddingHorizontal:16,paddingVertical:12,backgroundColor:'transparent'},
//   actionButtons:{flexDirection:'row',gap:10,marginTop:10},
//   filterButton:{paddingVertical:10},
//   leaveButton:{flex:1,height:45},
//   leavesButton:{flex:1,height:45},
//   loadingContainer:{flex:1,alignItems:'center',justifyContent:'center',minHeight:200},
//   loadingText:{marginTop:16,fontSize:16},
//   checkButtonContainer:{marginBottom:20},
//   checkButton:{height:50},
//   checkOutButton:{backgroundColor:'#FF9800'},
//   disabledButton:{opacity:0.6},
//   completedCard:{padding:16,borderRadius:16,alignItems:'center',borderWidth:1},
//   completedText:{fontSize:16,fontWeight:'bold',marginBottom:8},
//   completedTimes:{alignItems:'center'},
//   completedTime:{fontSize:14,marginBottom:2},
// });





// screens/AttendanceScreen.js
import { Audio } from 'expo-av';
import { useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  Vibration,
  View
} from 'react-native';
import AppButton from '../components/AppButton';
import Header from '../components/Header';
import { toast } from '../components/ToastProvider';
import { AuthContext } from '../context/AuthContext';
import { useOfficeLocation } from '../context/LocationContext';
import { ThemeContext } from '../context/ThemeContext';
import { attendanceService } from '../services/attendanceService';
import { leaveService } from '../services/leaveService';
import { checkBackgroundPermissionSetup, openLocationSettings, setupNotifications, startBackgroundLocation, stopBackgroundLocation } from '../utils/backgroundLocation';
import { getCurrentLocation, getDistance } from '../utils/locationUtils';

// Components
import AttendanceFilter from '../components/AttendanceFilter';
import AttendanceSummary from '../components/AttendanceSummary';
import GlobalModal from '../components/GlobalModal';
import LeaveRequestModal from '../components/LeaveRequestModal';
import LeaveRequestsList from '../components/LeaveRequestsList';
import LocationStatusCard from '../components/LocationStatusCard';
import TodayDetailsCard from '../components/TodayDetailsCard';
import TodayStatusCard from '../components/TodayStatusCard';

const AttendanceScreen = () => {
  const { theme } = useContext(ThemeContext);
  const { user, refreshUserData } = useContext(AuthContext);
  const { officeLocation, checkRadius } = useOfficeLocation();

  const [todayAttendance, setTodayAttendance] = useState(null);
  const [todayLeave, setTodayLeave] = useState(null);
  const [distance, setDistance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [agentShift, setAgentShift] = useState(null);
  const [workingTime, setWorkingTime] = useState('00:00');
  const [monthlySummary, setMonthlySummary] = useState(null);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [currentFilter, setCurrentFilter] = useState({
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1
  });
  const [filteredSummary, setFilteredSummary] = useState(null);
  const [showLeaveRequests, setShowLeaveRequests] = useState(false);
  const [activeLeaveModalVisible, setActiveLeaveModalVisible] = useState(false);
  const [activeLeaveDetails, setActiveLeaveDetails] = useState(null);
  const [permissionModalVisible, setPermissionModalVisible] = useState(false);
  const [permissionSetup, setPermissionSetup] = useState(null);
  const [sound, setSound] = useState(null);

  // Sound setup
  useEffect(() => {
    loadInitialData();
    setupNotifications();
    setupAudio();
    
    return () => {
      // Cleanup sound
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [user]);

  useEffect(() => {
    let interval;
    if (todayAttendance && !todayAttendance.checkOutTime) {
      interval = setInterval(updateWorkingTime, 60000);
    }
    return () => clearInterval(interval);
  }, [todayAttendance]);

  const setupAudio = async () => {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        staysActiveInBackground: false,
        playThroughEarpieceAndroid: false,
      });
    } catch (error) {
      console.error('Audio setup error:', error);
    }
  };

  // const playSound = async (type) => {
  //   try {
  //     // Unload previous sound if exists
  //     if (sound) {
  //       await sound.unloadAsync();
  //     }

  //     let soundToPlay;
      
  //     if (type === 'checkin') {
  //       // Create a check-in sound (positive, upbeat)
  //       soundToPlay = await Audio.Sound.createAsync(
  //         require('../assets/sounds/checkin.mp3')
  //       );
  //     } else if (type === 'checkout') {
  //       // Create a check-out sound (completion sound)
  //       soundToPlay = await Audio.Sound.createAsync(
  //         require('../assets/sounds/checkout.mp3')
  //       );
  //     }

  //     if (soundToPlay) {
  //       setSound(soundToPlay.sound);
  //       await soundToPlay.sound.playAsync();
        
  //       // Auto-unload after playing
  //       soundToPlay.sound.setOnPlaybackStatusUpdate((status) => {
  //         if (status.didJustFinish) {
  //           soundToPlay.sound.unloadAsync();
  //         }
  //       });
  //     }
  //   } catch (error) {
  //     console.error('Sound play error:', error);
  //     // Fallback to system beep and vibration
  //     playFallbackSound(type);
  //   }
  // };

  const playSound = async (type) => {
  try {
    // Simple vibration with different patterns
    if (type === 'checkin') {
      Vibration.vibrate([0, 100, 50, 100]); // Double short vibration
    } else {
      Vibration.vibrate([0, 200]); // Single longer vibration
    }
  } catch (error) {
    console.error('Sound play error:', error);
  }
};

  const playFallbackSound = (type) => {
    // Vibration pattern
    if (type === 'checkin') {
      Vibration.vibrate([0, 100, 50, 100]); // Short double vibration for check-in
    } else {
      Vibration.vibrate([0, 200]); // Single longer vibration for check-out
    }
  };

  // Load all initial data
  const loadInitialData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        loadAgentShift(),
        loadTodayStatus(),
        checkLocation(),
        loadMonthlySummary(),
        loadTodayLeave()
      ]);
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAgentShift = async () => {
    try {
      if (user?.shift) {
        setAgentShift(user.shift);
      } else {
        const freshUser = await refreshUserData();
        setAgentShift(freshUser.shift);
      }
    } catch (error) {
      console.error('Error loading agent shift:', error);
    }
  };

  const loadTodayStatus = async () => {
    try {
      let status = await attendanceService.getTodayStatus();
      if (!status) status = await attendanceService.getTodaysAttendance();
      setTodayAttendance(status);
      if (status && !status.checkOutTime) updateWorkingTime();
    } catch (error) {
      console.error('Error loading today status:', error);
      setTodayAttendance(null);
    }
  };

  const loadMonthlySummary = async (year = null, month = null) => {
    try {
      const filterYear = year || currentFilter.year;
      const filterMonth = month || currentFilter.month;
      const summary = await attendanceService.getMonthlySummary(filterMonth, filterYear);
      setFilteredSummary(summary);
      setMonthlySummary(summary);
    } catch (error) {
      console.error('Error loading monthly summary:', error);
    }
  };

  const loadTodayLeave = async () => {
    try {
      const leaves = await leaveService.getMyLeaves('agent');
      const today = new Date();
      const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const todayEnd = new Date(todayStart);
      todayEnd.setDate(todayEnd.getDate() + 1);

      const approvedLeave = leaves.find(leave => {
        const leaveStart = new Date(leave.startDate);
        const leaveEnd = new Date(leave.endDate);
        return leave.status === 'approved' && leaveStart <= todayEnd && leaveEnd >= todayStart;
      });

      setTodayLeave(approvedLeave || null);
    } catch (error) {
      console.error("Error loading today's leave:", error);
      setTodayLeave(null);
    }
  };

  // Check if agent has any active/approved leaves
  const checkActiveLeaves = async () => {
    try {
      const leaves = await leaveService.getMyLeaves('agent');
      const today = new Date();
      
      // Find any approved leave that is currently active or will be active in future
      const activeOrFutureLeave = leaves.find(leave => {
        const leaveEnd = new Date(leave.endDate);
        return leave.status === 'approved' && leaveEnd >= today;
      });

      return activeOrFutureLeave;
    } catch (error) {
      console.error("Error checking active leaves:", error);
      return null;
    }
  };

  // Handle leave request button click
  const handleLeaveRequestClick = async () => {
    const activeLeave = await checkActiveLeaves();
    
    if (activeLeave) {
      setActiveLeaveDetails(activeLeave);
      setActiveLeaveModalVisible(true);
    } else {
      setShowLeaveModal(true);
    }
  };

  const updateWorkingTime = () => {
    if (!todayAttendance || !todayAttendance.checkInTime) return;
    const checkInTime = new Date(todayAttendance.checkInTime);
    const diffMs = new Date() - checkInTime;
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    setWorkingTime(`${hours.toString().padStart(2,'0')}:${minutes.toString().padStart(2,'0')}`);
  };

  const checkLocation = async () => {
    try {
      const location = await getCurrentLocation();
      const dist = getDistance(location.latitude, location.longitude, officeLocation.latitude, officeLocation.longitude);
      setDistance(dist);
    } catch (error) {
      console.error('Error fetching distance:', error);
      setDistance(null);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        refreshUserData().then(freshUser => setAgentShift(freshUser.shift)),
        loadTodayStatus(),
        checkLocation(),
        loadMonthlySummary(),
        loadTodayLeave()
      ]);
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleCheckIn = async () => {
    if (!agentShift) return toast.error('No shift assigned.');
    if (todayLeave) return toast.info('You have an approved leave today.');
    if (distance === null || distance > checkRadius) return toast.error(`You must be within ${checkRadius} meters to check in.`);

    try {
      setChecking(true);
      const location = await getCurrentLocation();
      const result = await attendanceService.checkIn({
        shiftId: agentShift._id,
        location: { lat: location.latitude, lng: location.longitude },
        userType: 'agent'
      });

      if (result.success) {
        // Play check-in sound
        await playSound('checkin');
        toast.success('Checked in successfully!');
        await loadTodayStatus();
        await loadMonthlySummary();
        const startResult = await startBackgroundLocation();

        // Check background permission setup and prompt user if background not configured
        try {
          const setup = await checkBackgroundPermissionSetup();
          setPermissionSetup(setup);
          if (!setup.isFullyConfigured) {
            // show modal to guide user to enable "Allow all the time"
            setPermissionModalVisible(true);
          }
        } catch (permErr) {
          console.warn('Permission check failed:', permErr);
        }
      } else {
        toast.error(result.message || 'Unable to check in');
      }
    } catch (error) {
      console.error('Check-in error:', error);
      toast.error(error.message || 'Check-in failed');
    } finally { 
      setChecking(false); 
    }
  };

  const handleCheckOut = async () => {
    if (!todayAttendance) return toast.error('No check-in found today.');
    if (todayLeave) return toast.info('You have an approved leave today.');
    if (distance === null || distance > checkRadius) return toast.error(`You must be within ${checkRadius} meters to check out.`);

    try {
      setChecking(true);
      const location = await getCurrentLocation();
      const result = await attendanceService.checkOut({
        attendanceId: todayAttendance._id,
        location: { lat: location.latitude, lng: location.longitude },
        userType: 'agent'
      });

      if (result.success) {
        // Play check-out sound
        await playSound('checkout');
        toast.success('Checked out successfully!');
        await loadTodayStatus();
        await loadMonthlySummary();
        await stopBackgroundLocation();
      } else {
        toast.error(result.message || 'Unable to check out');
      }
    } catch (error) {
      console.error('Check-out error:', error);
      toast.error(error.message || 'Check-out failed');
    } finally { 
      setChecking(false); 
    }
  };

  const canCheckIn = () => !todayAttendance && !todayLeave && distance !== null && distance <= checkRadius && agentShift && !checking;
  const canCheckOut = () => todayAttendance && !todayAttendance.checkOutTime && !todayLeave && distance !== null && distance <= checkRadius && !checking;

  const handleLeaveSubmit = async (formData) => {
    try {
      const response = await leaveService.requestLeave({ ...formData, userType: 'agent' });
      if (response.success) {
        toast.success('Leave request submitted successfully!');
        setShowLeaveModal(false);
        await loadTodayLeave();
      } else {
        toast.error(response.message || 'Something went wrong.');
      }
    } catch (error) {
      console.error("Leave submit error:", error);
      toast.error(error.message || 'Failed to submit leave request');
    }
  };

  const handleFilterApply = (filter) => {
    setCurrentFilter(filter);
    loadMonthlySummary(filter.year, filter.month);
  };

  const getMonthName = (monthNumber) => {
    const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    return months[monthNumber-1] || '';
  };

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Header title="Attendance" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[styles.loadingText, { color: theme.colors.text }]}>Loading attendance data...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Header title="Attendance" />

      {/* Top Buttons */}
      <View style={styles.topSection}>
        <AppButton
          title={`📅 ${getMonthName(currentFilter.month)} ${currentFilter.year}`}
          onPress={() => setFilterModalVisible(true)}
          style={styles.filterButton}
        />
        <View style={styles.actionButtons}>
          <AppButton title="Request Leave" onPress={handleLeaveRequestClick} style={styles.leaveButton}/>
          <AppButton title={showLeaveRequests ? "Hide Leaves" : "My Leaves"} onPress={() => setShowLeaveRequests(!showLeaveRequests)} style={styles.leavesButton}/>
        </View>
      </View>

      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.colors.primary]} tintColor={theme.colors.primary}/>}
        style={styles.scrollView} contentContainerStyle={styles.scrollContent}>

        {/* Leave Request Modal */}
        <LeaveRequestModal visible={showLeaveModal} onClose={() => setShowLeaveModal(false)} onSubmit={handleLeaveSubmit}/>

        {/* Leave Requests List */}
        {showLeaveRequests && <LeaveRequestsList />}

        {/* Show Today's Leave if exists */}
        {todayLeave && (
          <View style={{ padding:16, backgroundColor:'#FFEBEE', borderRadius:12, marginBottom:10 }}>
            <Text style={{ color:'#D32F2F', fontWeight:'bold' }}>
              You have an approved leave today ({todayLeave.leaveType})
            </Text>
            <Text style={{ color:'#D32F2F' }}>
              From {new Date(todayLeave.startDate).toLocaleDateString()} to {new Date(todayLeave.endDate).toLocaleDateString()}
            </Text>
          </View>
        )}

        {/* Check In/Out Button */}
        <View style={styles.checkButtonContainer}>
          {!todayAttendance ? (
            <AppButton
              title={checking ? "Checking In..." : "Check In Now"}
              onPress={handleCheckIn}
              disabled={!canCheckIn()}
              style={[styles.checkButton, !canCheckIn() && styles.disabledButton]}
            />
          ) : !todayAttendance.checkOutTime ? (
            <AppButton
              title={checking ? "Checking Out..." : "Check Out Now"}
              onPress={handleCheckOut}
              disabled={!canCheckOut()}
              style={[styles.checkButton, styles.checkOutButton, !canCheckOut() && styles.disabledButton]}
            />
          ) : (
            <View style={[styles.completedCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
              <Text style={[styles.completedText, { color: theme.colors.text }]}>Today's attendance completed</Text>
              <View style={styles.completedTimes}>
                <Text style={[styles.completedTime, { color: theme.colors.textSecondary }]}>Check-in: {formatTime(todayAttendance.checkInTime)}</Text>
                <Text style={[styles.completedTime, { color: theme.colors.textSecondary }]}>Check-out: {formatTime(todayAttendance.checkOutTime)}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Monthly Summary */}
        {filteredSummary && <AttendanceSummary monthlySummary={filteredSummary} filter={currentFilter}/>}

        {/* Today's Status */}
        <TodayStatusCard todayAttendance={todayAttendance} agentShift={agentShift} workingTime={workingTime}/>

        {/* Today's Details */}
        {todayAttendance && <TodayDetailsCard todayAttendance={todayAttendance}/>}

        {/* Location Status */}
        <LocationStatusCard distance={distance} checkRadius={checkRadius} loading={loading}/>
      </ScrollView>

      {/* Filter Modal */}
      <AttendanceFilter visible={filterModalVisible} onClose={() => setFilterModalVisible(false)} onApply={handleFilterApply} currentFilter={currentFilter}/>
      
      {/* Active Leave Warning Modal */}
      {/* Background Permission Prompt Modal */}
      <GlobalModal
        visible={permissionModalVisible}
        onClose={() => setPermissionModalVisible(false)}
        title={permissionSetup?.isFullyConfigured ? 'Permissions OK' : 'Enable Background Location'}
        message={
          permissionSetup?.isFullyConfigured
            ? 'Background location is already enabled.'
            : (permissionSetup?.message || 'To enable Auto Checkout even when the app is closed, please allow background location ("Allow all the time").')
        }
        icon={permissionSetup?.isFullyConfigured ? '✅' : '📍'}
        type="info"
        buttons={[
          {
            text: 'Open Settings',
            icon: '⚙️',
            color: '#2196F3',
            onPress: async () => {
              setPermissionModalVisible(false);
              try {
                await openLocationSettings();
              } catch (e) {
                console.warn('Failed to open settings', e);
              }
            }
          },
          {
            text: 'Remind me later',
            icon: '⏳',
            color: '#FF9800',
            onPress: () => setPermissionModalVisible(false)
          }
        ]}
      />

      <GlobalModal
        visible={activeLeaveModalVisible}
        onClose={() => {
          setActiveLeaveModalVisible(false);
          setActiveLeaveDetails(null);
        }}
        title="Active Leave Found"
        message={
          activeLeaveDetails
            ? `You already have an approved leave from ${new Date(activeLeaveDetails.startDate).toLocaleDateString('en-PK')} to ${new Date(activeLeaveDetails.endDate).toLocaleDateString('en-PK')}.\n\nLeave Type: ${activeLeaveDetails.leaveType}\nReason: ${activeLeaveDetails.reason}\n\nYou cannot request another leave until your current leave ends.`
            : 'You have an active approved leave. Please wait until it ends before requesting another leave.'
        }
        icon="🚫"
        type="warning"
        buttons={[
          {
            text: 'View My Leaves',
            icon: '📋',
            color: '#2196F3',
            onPress: () => {
              setShowLeaveRequests(true);
            },
          },
          {
            text: 'OK, Got It',
            icon: '✅',
            color: '#FF9800',
            onPress: () => {},
          },
        ]}
      />
    </View>
  );
};

const formatTime = (dateString) => {
  if (!dateString) return '--:--';
  return new Date(dateString).toLocaleTimeString('en-PK', { hour:'2-digit', minute:'2-digit', hour12:true, timeZone:'Asia/Karachi' });
};

export default AttendanceScreen;

const styles = StyleSheet.create({
  container:{flex:1},
  scrollView:{flex:1},
  scrollContent:{padding:16,paddingBottom:20},
  topSection:{paddingHorizontal:16,paddingVertical:12,backgroundColor:'transparent'},
  actionButtons:{flexDirection:'row',gap:10,marginTop:10},
  filterButton:{paddingVertical:10},
  leaveButton:{flex:1,height:45},
  leavesButton:{flex:1,height:45},
  loadingContainer:{flex:1,alignItems:'center',justifyContent:'center',minHeight:200},
  loadingText:{marginTop:16,fontSize:16},
  checkButtonContainer:{marginBottom:20},
  checkButton:{height:50},
  checkOutButton:{backgroundColor:'#FF9800'},
  disabledButton:{opacity:0.6},
  completedCard:{padding:16,borderRadius:16,alignItems:'center',borderWidth:1},
  completedText:{fontSize:16,fontWeight:'bold',marginBottom:8},
  completedTimes:{alignItems:'center'},
  completedTime:{fontSize:14,marginBottom:2},
});