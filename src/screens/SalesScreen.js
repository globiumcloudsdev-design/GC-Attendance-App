// src/screens/SalesScreen.js
import { useContext, useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Alert
} from 'react-native';
import Header from '../components/Header';
import { ThemeContext } from '../context/ThemeContext';
import { AuthContext } from '../context/AuthContext';
import { salesService } from '../services/salesService';
import SalesOverview from '../components/sales/SalesOverview';
import PromoCodesList from '../components/sales/PromoCodesList';
import RecentBookings from '../components/sales/RecentBookings';
import PerformanceMetrics from '../components/sales/PerformanceMetrics';
import TimeRangeSelector from '../components/sales/TimeRangeSelector';
import MonthlyTargetProgress from '../components/sales/MonthlyTargetProgress';
import MonthSelector from '../components/sales/MonthSelector';

const SalesScreen = () => {
  const { theme } = useContext(ThemeContext);
  const { user } = useContext(AuthContext);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [timeRange, setTimeRange] = useState('month');
  const [selectedMonth, setSelectedMonth] = useState('');

  // State for all data
  const [salesOverview, setSalesOverview] = useState(null);
  const [promoCodes, setPromoCodes] = useState([]);
  const [recentBookings, setRecentBookings] = useState([]);
  const [performanceMetrics, setPerformanceMetrics] = useState(null);
  const [bookingStats, setBookingStats] = useState(null);
  const [monthlyProgress, setMonthlyProgress] = useState({
    currentBookings: 0,
    monthlyTarget: 0
  });

  // Get current month on component mount
  useEffect(() => {
    const currentDate = new Date();
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const currentMonth = `${months[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
    setSelectedMonth(currentMonth);
  }, []);

  // Calculate dates based on time range
  const getDateRange = useCallback((range, month = null) => {
    const now = new Date();
    let start = new Date();

    if (month) {
      // Parse selected month
      const [monthName, year] = month.split(' ');
      const monthIndex = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ].indexOf(monthName);

      if (monthIndex !== -1) {
        start = new Date(year, monthIndex, 1);
        const end = new Date(year, monthIndex + 1, 0); // Last day of month
        return {
          startDate: start.toISOString().split('T')[0],
          endDate: end.toISOString().split('T')[0],
          month: month
        };
      }
    }

    switch (range) {
      case 'day':
        start.setDate(now.getDate() - 1);
        break;
      case 'week':
        start.setDate(now.getDate() - 7);
        break;
      case 'month':
        start.setMonth(now.getMonth() - 1);
        break;
      case 'year':
        start.setFullYear(now.getFullYear() - 1);
        break;
      default:
        start.setMonth(now.getMonth() - 1);
    }

    return {
      startDate: start.toISOString().split('T')[0],
      endDate: now.toISOString().split('T')[0],
      month: selectedMonth
    };
  }, [selectedMonth]);

  // Fetch monthly progress data
  const fetchMonthlyProgress = useCallback(async (month) => {
    if (!user?.id) return;

    try {
      console.log('📊 Fetching monthly progress for:', month);

      // For now, we'll use existing booking stats
      // Later you can implement dedicated monthly stats API
      if (bookingStats) {
        setMonthlyProgress({
          // currentBookings: bookingStats.overview?.totalBookings || 0,
          currentBookings: bookingStats.overview?.completedBookings || 0,
          monthlyTarget: user.monthlyTarget || 10
        });
      }
    } catch (error) {
      console.error('💥 Error fetching monthly progress:', error);
      // Fallback to current month's booking stats
      if (bookingStats) {
        setMonthlyProgress({
          currentBookings: bookingStats.overview?.totalBookings || 0,
          monthlyTarget: user.monthlyTarget || 10
        });
      }
    }
  }, [user, bookingStats]);

  // Fetch all sales data
  const fetchSalesData = useCallback(async (isRefreshing = false) => {
    if (!user?.id) {
      console.log('❌ No user ID found, skipping fetch');
      return;
    }

    try {
      console.log('🔄 Starting sales data fetch for agent:', user.id);

      if (!isRefreshing) setLoading(true);

      const dateParams = getDateRange(timeRange, selectedMonth);
      console.log('📅 Date range params:', dateParams);

      // Fetch all data in parallel
      const [overviewResponse, conversionResponse, bookingsResponse, statsResponse] = await Promise.all([
        salesService.getAgentSalesOverview(user.id, dateParams),
        salesService.getAgentConversionRates(user.id, dateParams),
        salesService.getAgentBookings(user.id, { ...dateParams, limit: 10 }),
        salesService.getAgentBookingStats(user.id, dateParams)
      ]);

      console.log('✅ All APIs responded successfully');

      // Set data with proper mapping
      if (overviewResponse.success) {
        setSalesOverview(overviewResponse.data);
        setPromoCodes(overviewResponse.data.promoCodeAnalytics || []);
        console.log('📈 Overview data set');
      }

      if (conversionResponse.success) {
        setPerformanceMetrics(conversionResponse.data);
        console.log('📊 Performance metrics set');
      }

      if (bookingsResponse.success) {
        setRecentBookings(bookingsResponse.data.bookings || []);
        console.log('📦 Recent bookings set:', bookingsResponse.data.bookings?.length);
      }

      if (statsResponse.success) {
        setBookingStats(statsResponse.data);
        console.log('📋 Booking stats set');

        // Update monthly progress with current data
        setMonthlyProgress({
          currentBookings: statsResponse.data.overview?.totalBookings || 0,
          monthlyTarget: user.monthlyTarget || 10
        });
      }

    } catch (error) {
      console.error('💥 Error fetching sales data:', error);

      Alert.alert(
        'Error',
        error.response?.data?.message || 'Failed to load sales data. Please try again.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
      console.log('🏁 Fetch process completed');
    }
  }, [user, timeRange, selectedMonth, getDateRange]);

  // Fetch monthly progress when month changes
  useEffect(() => {
    if (selectedMonth && bookingStats) {
      fetchMonthlyProgress(selectedMonth);
    }
  }, [selectedMonth, bookingStats, fetchMonthlyProgress]);

  // Pull to refresh
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchSalesData(true);
  }, [fetchSalesData]);

  // Initial load and when dependencies change
  useEffect(() => {
    fetchSalesData();
  }, [fetchSalesData]);

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Header title="Sales Analytics" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[styles.loadingText, { color: theme.colors.text }]}>
            Loading sales data...
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Header title="Sales Analytics" />

      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.content}>
          {/* Monthly Target Progress */}
          <MonthlyTargetProgress
            monthlyTarget={monthlyProgress.monthlyTarget}
            currentBookings={monthlyProgress.currentBookings}
            theme={theme}
            currentMonth={selectedMonth}
          />

          {/* Month Selector */}
          <MonthSelector
            currentMonth={selectedMonth}
            onMonthChange={setSelectedMonth}
            theme={theme}
          />

          {/* Time Range Selector */}
          {/* <TimeRangeSelector
            timeRange={timeRange}
            onTimeRangeChange={setTimeRange}
            theme={theme}
          /> */}

          {/* Sales Overview Cards */}
          {salesOverview && (
            <SalesOverview
              data={salesOverview}
              theme={theme}
              timeRange={timeRange}
            />
          )}

          {/* Performance Metrics */}
          {/* {performanceMetrics && (
            <PerformanceMetrics
              data={performanceMetrics}
              theme={theme}
            />
          )} */}

          {/* Booking Statistics */}
          {bookingStats && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Sales Statistics
              </Text>
              <View style={[styles.statsCard, { backgroundColor: theme.colors.surface }]}>
                <View style={styles.statRow}>
                  <StatItem
                    label="Total Sales"
                    value={bookingStats.overview?.totalBookings || 0}
                    theme={theme}
                  />
                  <StatItem
                    label="Completed"
                    value={bookingStats.overview?.completedBookings || 0}
                    theme={theme}
                    valueColor="#10B981"
                  />
                </View>
                <View style={styles.statRow}>
                  <StatItem
                    label="Pending"
                    value={bookingStats.overview?.pendingBookings || 0}
                    theme={theme}
                    valueColor="#F59E0B"
                  />
                  <StatItem
                    label="Cancelled"
                    value={bookingStats.overview?.cancelledBookings || 0}
                    theme={theme}
                    valueColor="#EF4444"
                  />
                </View>
              </View>
            </View>
          )}

          {/* Promo Codes Performance */}
          <PromoCodesList
            promoCodes={promoCodes}
            theme={theme}
          />

          {/* Recent Bookings */}
          <RecentBookings
            bookings={recentBookings}
            theme={theme}
          />

          {/* Empty State */}
          {!salesOverview && !promoCodes.length && !recentBookings.length && (
            <View style={styles.emptyState}>
              <Text style={[styles.emptyStateText, { color: theme.colors.textSecondary }]}>
                No sales data available for the selected period
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

// Stat Item Component
const StatItem = ({ label, value, theme, valueColor }) => (
  <View style={styles.statItem}>
    <Text style={[styles.statValue, { color: valueColor || theme.colors.primary }]}>
      {value}
    </Text>
    <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
      {label}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    padding: 16,
    paddingBottom: 32,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  statsCard: {
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default SalesScreen; ''