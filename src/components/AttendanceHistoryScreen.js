// screens/AttendanceHistoryScreen.js
import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Dimensions
} from 'react-native';
import { ThemeContext } from '../context/ThemeContext';
import { AuthContext } from '../context/AuthContext';
import Header from '../components/Header';
import AttendanceCard from '../components/AttendanceCard';
import AttendanceSummary from '../components/AttendanceSummary';
import { attendanceService } from '../services/attendanceService';

const { width } = Dimensions.get('window');

const AttendanceHistoryScreen = () => {
  const { theme } = useContext(ThemeContext);
  const { user } = useContext(AuthContext);
  
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadAttendanceHistory();
  }, []);

  const loadAttendanceHistory = async () => {
    try {
      setLoading(true);
      const history = await attendanceService.getAttendanceHistory(100);
      setAttendanceHistory(history.records || []);
    } catch (error) {
      console.error('Error loading attendance history:', error);
      setAttendanceHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAttendanceHistory();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Header title="Attendance History" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[styles.loadingText, { color: theme.colors.text }]}>
            Loading attendance history...
          </Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[theme.colors.primary]}
          tintColor={theme.colors.primary}
        />
      }
      style={{ backgroundColor: theme.colors.background }}
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Header title="Attendance History" />
        
        <View style={styles.content}>
          {/* Summary Card */}
          <AttendanceSummary 
            attendanceHistory={attendanceHistory}
          />

          {/* History List */}
          <View style={styles.historySection}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              📋 Recent Attendance
            </Text>
            
            {attendanceHistory.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
                  No attendance records found
                </Text>
              </View>
            ) : (
              attendanceHistory.map((attendance, index) => (
                <AttendanceCard 
                  key={attendance._id || index}
                  attendance={attendance}
                />
              ))
            )}
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  historySection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
});

export default AttendanceHistoryScreen;