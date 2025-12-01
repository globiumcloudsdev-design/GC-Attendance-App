// src/screens/HomeScreen.js
import { useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity
} from 'react-native';
import Header from '../components/Header';
import StatCard from '../components/StatCard';
import { AuthContext } from '../context/AuthContext';
import { useOfficeLocation } from '../context/LocationContext';
import { ThemeContext } from '../context/ThemeContext';
import { attendanceService } from '../services/attendanceService';
import { salesService } from '../services/salesService';
import { getAddressFromCoords, getCurrentLocation, getDistance } from '../utils/locationUtils';
import { useNavigation } from 'expo-router';

const HomeScreen = () => {
  const navigation = useNavigation();
  const { theme } = useContext(ThemeContext);
  const { user } = useContext(AuthContext);
  const { officeLocation, checkRadius } = useOfficeLocation();

  const [distance, setDistance] = useState(null);
  const [currentAddress, setCurrentAddress] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isAtOffice, setIsAtOffice] = useState(false);
  const [agentStats, setAgentStats] = useState(null);
  const [attendanceData, setAttendanceData] = useState({
    todayStatus: null,
    monthlyStats: null,
    todaysCheckIns: 0,
    lastCheckInTime: null
  });

  /* ---------- Helpers to normalize backend shapes ---------- */

  // pick most recent record from array by checkInTime/createdAt
  function pickMostRecent(arr) {
    if (!Array.isArray(arr) || arr.length === 0) return null;
    return arr.slice().sort((a, b) => {
      const aT = (a.checkInTime || a.createdAt) ? new Date(a.checkInTime || a.createdAt).getTime() : 0;
      const bT = (b.checkInTime || b.createdAt) ? new Date(b.checkInTime || b.createdAt).getTime() : 0;
      return bT - aT;
    })[0];
  }

  // normalize monthly stats from different possible shapes
  function normalizeMonthlyStats(payload) {
    if (!payload) return null;

    // if payload.summary present
    if (payload.summary && typeof payload.summary === 'object') {
      const s = payload.summary;
      return {
        present: s.present ?? s.presentDays ?? 0,
        late: s.late ?? 0,
        absent: s.absent ?? 0,
        completed: s.completed ?? s.completedDays ?? 0,
        totalLateMinutes: s.totalLateMinutes ?? 0,
        totalOvertimeMinutes: s.totalOvertimeMinutes ?? 0,
        raw: payload,
        records: payload.records ?? payload.records ?? []
      };
    }

    // if payload itself already flat stats
    if (typeof payload.present === 'number' || typeof payload.late === 'number') {
      return {
        present: payload.present ?? 0,
        late: payload.late ?? 0,
        absent: payload.absent ?? 0,
        completed: payload.completed ?? 0,
        totalLateMinutes: payload.totalLateMinutes ?? 0,
        totalOvertimeMinutes: payload.totalOvertimeMinutes ?? 0,
        raw: payload,
        records: payload.records ?? []
      };
    }

    // if payload is array (records)
    if (Array.isArray(payload)) {
      const present = payload.filter(r => r.status === 'present').length;
      const late = payload.filter(r => r.status === 'late').length;
      const absent = payload.filter(r => r.status === 'absent').length;
      const completed = payload.filter(r => r.checkOutTime).length;
      const totalLateMinutes = payload.reduce((s, r) => s + (r.lateMinutes || 0), 0);
      const totalOvertimeMinutes = payload.reduce((s, r) => s + (r.overtimeMinutes || 0), 0);
      return { present, late, absent, completed, totalLateMinutes, totalOvertimeMinutes, raw: payload, records: payload };
    }

    // fallback: try to extract nested `data` or `result`
    if (payload.data) return normalizeMonthlyStats(payload.data);
    if (payload.result) return normalizeMonthlyStats(payload.result);

    // unknown shape
    return null;
  }

  /* ---------- Data fetchers ---------- */

  const fetchAttendanceData = async () => {
    try {
      const [todayStatusResp, monthlyStatsResp] = await Promise.allSettled([
        attendanceService.getTodayStatus?.(),
        attendanceService.getMonthlySummary?.()
      ]);

      // today status handling (can be object or array)
      let todayStatus = null;
      if (todayStatusResp.status === 'fulfilled') {
        const t = todayStatusResp.value?.data ?? todayStatusResp.value;
        if (Array.isArray(t)) {
          todayStatus = pickMostRecent(t);
        } else if (t && typeof t === 'object') {
          // some APIs nest inside .data or .record
          todayStatus = t.record ?? t.attendance ?? t;
        } else {
          todayStatus = null;
        }
      }

      // monthly stats normalize
      let monthlyStats = null;
      if (monthlyStatsResp.status === 'fulfilled') {
        const m = monthlyStatsResp.value?.data ?? monthlyStatsResp.value;
        monthlyStats = normalizeMonthlyStats(m);
      }

      // compute helpers
      const todaysCheckIns = todayStatus ? 1 : 0;
      const lastCheckInTime = todayStatus?.checkInTime || todayStatus?.createdAt || null;

      setAttendanceData({
        todayStatus,
        monthlyStats,
        todaysCheckIns,
        lastCheckInTime
      });

    } catch (error) {
      console.error('❌ Error fetching attendance:', error);
      setAttendanceData({
        todayStatus: null,
        monthlyStats: null,
        todaysCheckIns: 0,
        lastCheckInTime: null
      });
    }
  };

  const fetchAgentStats = async () => {
    if (!user?.id) return;
    try {
      const [overviewResponse, statsResponse, bookingsResponse] = await Promise.all([
        salesService.getAgentSalesOverview(user.id),
        salesService.getAgentBookingStats(user.id),
        salesService.getAgentBookings(user.id, { limit: 5 })
      ]);

      const stats = {
        overview: overviewResponse?.data?.overview || {},
        bookingStats: statsResponse?.data?.overview || {},
        recentBookings: bookingsResponse?.data?.bookings || bookingsResponse?.data || [],
        promoCodes: overviewResponse?.data?.promoCodeAnalytics || []
      };

      setAgentStats(stats);
    } catch (error) {
      console.error('❌ Error fetching agent stats:', error);
      setAgentStats(null);
    }
  };

  const fetchLocationData = async () => {
    try {
      const location = await getCurrentLocation();
      const dist = getDistance(
        location.latitude,
        location.longitude,
        officeLocation.latitude,
        officeLocation.longitude
      );
      const address = await getAddressFromCoords(location.latitude, location.longitude);
      setCurrentAddress(address);
      setIsAtOffice(dist <= checkRadius);
      setDistance(dist);
    } catch (error) {
      console.error('❌ Error fetching location:', error);
      setCurrentAddress('Address unavailable');
      setIsAtOffice(false);
    }
  };

  const fetchAllData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        fetchLocationData(),
        fetchAttendanceData(),
        fetchAgentStats()
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
    // re-run when user/office/settings change
  }, [officeLocation, checkRadius, user]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAllData();
    setRefreshing(false);
  };

  /* ---------- UI helpers ---------- */

  const formatDistance = (dist) => {
    if (dist == null) return 'Unknown';
    if (dist <= checkRadius) return 'At Office 🏢';
    if (dist < 1000) return `${dist.toFixed(0)} m`;
    return `${(dist / 1000).toFixed(2)} km`;
  };

  const formatCurrency = (amount) => `$ ${amount?.toLocaleString('en-IN') || '0'}`;

  const formatTime = (dateString) => {
    if (!dateString) return 'None';
    return new Date(dateString).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  const goToAttendance = () => navigation.navigate('Attendance');
  const goToSales = (bookingId = null) => navigation.navigate('Sales', bookingId ? { bookingId } : {});

  // normalize monthly stats for UI display
  const ms = attendanceData.monthlyStats || {};
  const presentCount = ms.present ?? 0;
  const lateCount = ms.late ?? 0;
  const absentCount = ms.absent ?? 0;
  const totalLateMinutes = ms.totalLateMinutes ?? 0;
  const completedCount = ms.completed ?? 0;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Header title="Home" />
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.colors.primary]} tintColor={theme.colors.primary} />}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>

          {/* Attendance */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Attendance</Text>

            <View style={styles.statsGrid}>
              <TouchableOpacity style={styles.statItem} onPress={goToAttendance}>
                <StatCard title="Today's Check-ins" value={String(attendanceData.todaysCheckIns ?? 0)} theme={theme} />
              </TouchableOpacity>

              <TouchableOpacity style={styles.statItem} onPress={goToAttendance}>
                <StatCard title="Last Check-in" value={attendanceData.lastCheckInTime ? formatTime(attendanceData.lastCheckInTime) : 'None'} theme={theme} />
              </TouchableOpacity>

              {/* <View style={styles.statItem}>
                <StatCard title="Check-in Time" value={attendanceData.todayStatus?.checkInTime ? formatTime(attendanceData.todayStatus.checkInTime) : 'N/A'} theme={theme} valueColor="#10B981"/>
              </View>

              <View style={styles.statItem}>
                <StatCard title="Check-out Time" value={attendanceData.todayStatus?.checkOutTime ? formatTime(attendanceData.todayStatus.checkOutTime) : 'Not checked out'} theme={theme} valueColor={attendanceData.todayStatus?.checkOutTime ? '#10B981' : '#F59E0B'}/>
              </View> */}
              {attendanceData.todayStatus?.checkInTime &&
                attendanceData.todayStatus?.checkOutTime && (
                  <>
                    <View style={styles.statItem}>
                      <StatCard
                        title="Check-in Time"
                        value={formatTime(attendanceData.todayStatus.checkInTime)}
                        theme={theme}
                        valueColor="#10B981"
                      />
                    </View>

                    <View style={styles.statItem}>
                      <StatCard
                        title="Check-out Time"
                        value={formatTime(attendanceData.todayStatus.checkOutTime)}
                        theme={theme}
                        valueColor="#10B981"
                      />
                    </View>
                  </>
                )}

            </View>

            {loading ? <ActivityIndicator size="large" color={theme.colors.primary} /> : (
              <>
                <TouchableOpacity onPress={goToAttendance}>
                  <StatCard title="Distance from Office" value={distance ? formatDistance(distance) : 'Permission denied'} status={isAtOffice ? 'success' : 'default'} theme={theme} />
                </TouchableOpacity>

                <View style={[styles.addressCard, { backgroundColor: theme.colors.surface }]}>
                  <Text style={[styles.addressTitle, { color: theme.colors.text }]}>Current Location</Text>
                  <Text style={[styles.addressText, { color: theme.colors.text }]}>{currentAddress}</Text>
                </View>
              </>
            )}
          </View>

          {/* This Month */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>This Month</Text>

            <View style={styles.statsGrid}>
              <View style={styles.statItem}><StatCard title="Present Days" value={String(presentCount)} theme={theme} valueColor="#10B981" /></View>
              <View style={styles.statItem}><StatCard title="Late Days" value={String(lateCount)} theme={theme} valueColor="#F59E0B" /></View>
              <View style={styles.statItem}><StatCard title="Absent" value={String(absentCount)} theme={theme} valueColor="#E63946" /></View>
              <View style={styles.statItem}><StatCard title="Late Minutes" value={String(totalLateMinutes)} theme={theme} /></View>
            </View>
          </View>

          {/* Sales / Agent */}
          {agentStats && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Sales Performance</Text>
              <View style={styles.statsGrid}>
                <View style={styles.statItem}><StatCard title="Total Bookings" value={String(agentStats.overview.totalBookings || 0)} theme={theme} /></View>
                <View style={styles.statItem}><StatCard title="Promo Codes" value={String(agentStats.overview.totalPromoCodes || 0)} theme={theme} /></View>
              </View>

              {agentStats.recentBookings.length > 0 && (
                <TouchableOpacity onPress={() => goToSales()} style={[styles.recentActivity, { backgroundColor: theme.colors.surface }]}>
                  <Text style={[styles.detailedTitle, { color: theme.colors.text }]}>Recent Bookings ({agentStats.recentBookings.length})</Text>
                  {agentStats.recentBookings.slice(0, 3).map(b => (
                    <TouchableOpacity key={b._id} style={styles.bookingItem} onPress={() => goToSales(b._id)} activeOpacity={0.8}>
                      <View style={styles.bookingInfo}>
                        <Text style={[styles.bookingId, { color: theme.colors.text }]}>#{b.bookingId}</Text>
                        <Text style={[styles.bookingCustomer, { color: theme.colors.textSecondary }]}>{b.formData?.firstName} {b.formData?.lastName}</Text>
                      </View>
                      <View style={styles.bookingRight}>
                        <Text style={[styles.bookingAmount, { color: theme.colors.primary }]}>{formatCurrency(b.discountedPrice)}</Text>
                        <Text style={[styles.bookingStatus, { color: b.status === 'completed' ? '#10B981' : b.status === 'pending' ? '#F59E0B' : '#6B7280' }]}>{b.status?.toUpperCase()}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Office Info */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Office Information</Text>
            <View style={[styles.addressCard, { backgroundColor: theme.colors.surface }]}>
              <Text style={[styles.addressTitle, { color: theme.colors.text }]}>Office Location</Text>
              <Text style={[styles.addressText, { color: theme.colors.text }]}>{officeLocation.address}</Text>
              <Text style={[styles.coordsText, { color: theme.colors.textSecondary }]}>Check-in Radius: {checkRadius} meters</Text>
            </View>
          </View>

          {/* User Info */}
          {user && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Agent Information</Text>
              <View style={[styles.userCard, { backgroundColor: theme.colors.surface }]}>
                <Text style={[styles.userName, { color: theme.colors.text }]}>{user.agentName || 'Agent'}</Text>
                <Text style={[styles.userId, { color: theme.colors.textSecondary }]}>ID: {user.agentId || user.id}</Text>
                {user.email && <Text style={[styles.userEmail, { color: theme.colors.textSecondary }]}>{user.email}</Text>}
              </View>
            </View>
          )}

        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 16 },
  statItem: { width: '48%', marginBottom: 12 },

  addressCard: { padding: 16, borderRadius: 12, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  addressTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
  addressText: { fontSize: 14, marginBottom: 4 },
  coordsText: { fontSize: 12, fontStyle: 'italic' },

  recentActivity: { padding: 12, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  detailedTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 12 },
  bookingItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  bookingInfo: { flex: 1 },
  bookingId: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  bookingCustomer: { fontSize: 12, color: '#6B7280' },
  bookingRight: { alignItems: 'flex-end' },
  bookingAmount: { fontSize: 14, fontWeight: 'bold', marginBottom: 2 },
  bookingStatus: { fontSize: 10, fontWeight: 'bold' },

  userCard: { padding: 16, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  userName: { fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  userId: { fontSize: 14, marginBottom: 2 },
  userEmail: { fontSize: 14 },
});

export default HomeScreen;
