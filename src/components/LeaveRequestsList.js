// src/components/LeaveRequestsList.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { ThemeContext } from '../context/ThemeContext';
import { leaveService } from '../services/leaveService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = Math.min(360, Math.round(SCREEN_WIDTH * 0.88)); // responsive card width

const LeaveRequestsList = () => {
  const { theme, isDarkMode } = React.useContext(ThemeContext);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [requestsPerPage, setRequestsPerPage] = useState(5);

  useEffect(() => {
    loadLeaveRequests();
  }, []);

  const loadLeaveRequests = async () => {
    try {
      setLoading(true);
      const requests = await leaveService.getMyLeaves('agent');
      // Ensure array
      setLeaveRequests(Array.isArray(requests) ? requests : []);
    } catch (error) {
      console.error('Error loading leave requests:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadLeaveRequests();
  };

  // Pagination calculations
  const getPaginatedRequests = () => {
    const startIndex = (currentPage - 1) * requestsPerPage;
    const endIndex = startIndex + requestsPerPage;
    return leaveRequests.slice(startIndex, endIndex);
  };

  const totalPages = Math.ceil(leaveRequests.length / requestsPerPage) || 1;
  const paginatedRequests = getPaginatedRequests();

  // Pagination handlers
  const goToPage = (page) => {
    setCurrentPage(page);
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const goToPrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      const startPage = Math.max(1, currentPage - 2);
      const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
      for (let i = startPage; i <= endPage; i++) pages.push(i);
    }

    return pages;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return theme.colors.success;
      case 'rejected': return theme.colors.error;
      case 'pending': return '#F59E0B';
      default: return theme.colors.textSecondary;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved': return '✅';
      case 'rejected': return '❌';
      case 'pending': return '⏳';
      default: return '📝';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-PK', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const getDaysCount = (startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, {
        backgroundColor: theme.colors.card || theme.colors.surface,
        borderColor: theme.colors.border
      }]}>
        <Text style={[styles.loadingText, { color: theme.colors.text }]}>
          Loading leave requests...
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.mainContainer, {
      backgroundColor: theme.colors.card || theme.colors.surface,
      borderColor: theme.colors.border
    }]}>
      <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
        <Text style={[styles.title, { color: theme.colors.text }]}>📋 My Leave Requests</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          {leaveRequests.length} request{leaveRequests.length !== 1 ? 's' : ''} found
        </Text>

        {/* {leaveRequests.length > 0 && (
          <View style={styles.recordsPerPageContainer}>
            <Text style={[styles.recordsPerPageLabel, { color: theme.colors.textSecondary }]}>Show:</Text>
            {[5,10,20].map(n => (
              <TouchableOpacity
                key={n}
                style={[
                  styles.recordsPerPageButton,
                  requestsPerPage === n && [styles.recordsPerPageButtonActive, { backgroundColor: theme.colors.primary }]
                ]}
                onPress={() => { setRequestsPerPage(n); setCurrentPage(1); }}
              >
                <Text style={[
                  styles.recordsPerPageText,
                  requestsPerPage === n && styles.recordsPerPageTextActive
                ]}>
                  {n}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )} */}
      </View>

      {leaveRequests.length === 0 ? (
        <View style={styles.noDataContainer}>
          <Text style={[styles.noDataEmoji, { color: theme.colors.textSecondary }]}>📭</Text>
          <Text style={[styles.noDataText, { color: theme.colors.textSecondary }]}>No leave requests found</Text>
          <Text style={[styles.noDataSubtext, { color: theme.colors.textSecondary }]}>
            Submit your first leave request using the button above
          </Text>
        </View>
      ) : (
        <>
          {/* Outer vertical ScrollView to allow pull-to-refresh */}
          <ScrollView
            style={styles.verticalScroll}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[theme.colors.primary]}
                tintColor={theme.colors.primary}
              />
            }
            nestedScrollEnabled={true}
          >
            {/* Horizontal scroll for cards */}
            <ScrollView
              horizontal={true}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalContainer}
              nestedScrollEnabled={true}
            >
              {paginatedRequests.map((request, index) => {
                const globalIndex = (currentPage - 1) * requestsPerPage + index;
                return (
                  <View
                    key={request._id || globalIndex}
                    style={[
                      styles.requestCard,
                      {
                        width: CARD_WIDTH,
                        backgroundColor: theme.colors.background,
                        borderLeftColor: getStatusColor(request.status),
                        shadowColor: isDarkMode ? '#000' : theme.colors.border
                      }
                    ]}
                  >
                    {/* Scrollable content inside card if long */}
                    <ScrollView nestedScrollEnabled={true} showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
                      {/* Header Row */}
                      <View style={styles.requestHeader}>
                        <View style={styles.typeContainer}>
                          <Text style={[styles.leaveType, { color: theme.colors.primary }]}>
                            {request.leaveType?.charAt(0).toUpperCase() + request.leaveType?.slice(1) || 'Leave'}
                          </Text>
                          <View style={[styles.daysBadge, { backgroundColor: theme.colors.border + '20' }]}>
                            <Text style={[styles.daysText, { color: theme.colors.text }]}>
                              {getDaysCount(request.startDate, request.endDate)} day{getDaysCount(request.startDate, request.endDate) !== 1 ? 's' : ''}
                            </Text>
                          </View>
                        </View>
                        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(request.status) }]}>
                          <Text style={styles.statusIcon}>{getStatusIcon(request.status)}</Text>
                          <Text style={styles.statusText}>
                            {request.status?.charAt(0).toUpperCase() + request.status?.slice(1)}
                          </Text>
                        </View>
                      </View>

                      {/* Dates Row */}
                      <View style={styles.datesContainer}>
                        <View style={styles.dateItem}>
                          <Text style={[styles.dateLabel, { color: theme.colors.textSecondary }]}>Start:</Text>
                          <Text style={[styles.dateValue, { color: theme.colors.text }]}>{formatDate(request.startDate)}</Text>
                        </View>
                        <View style={styles.dateItem}>
                          <Text style={[styles.dateLabel, { color: theme.colors.textSecondary }]}>End:</Text>
                          <Text style={[styles.dateValue, { color: theme.colors.text }]}>{formatDate(request.endDate)}</Text>
                        </View>
                      </View>

                      {/* Reason */}
                      {request.reason && (
                        <View style={styles.reasonContainer}>
                          <Text style={[styles.reasonLabel, { color: theme.colors.textSecondary }]}>Reason:</Text>
                          <Text style={[styles.reasonText, { color: theme.colors.text }]}>{request.reason}</Text>
                        </View>
                      )}

                      {/* Footer */}
                      <View style={[styles.footer, { borderTopColor: theme.colors.border }]}>
                        <Text style={[styles.createdText, { color: theme.colors.textSecondary }]}>
                          Submitted: {formatDate(request.createdAt)}
                        </Text>
                      </View>
                    </ScrollView>
                  </View>
                );
              })}
            </ScrollView>
          </ScrollView>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <View style={[styles.paginationContainer, { borderTopColor: theme.colors.border }]}>
              <View style={styles.paginationInfo}>
                <Text style={[styles.paginationText, { color: theme.colors.textSecondary }]}>
                  Showing {((currentPage - 1) * requestsPerPage) + 1} to {Math.min(currentPage * requestsPerPage, leaveRequests.length)} of {leaveRequests.length} requests
                </Text>
              </View>

              <View style={styles.paginationControls}>
                <TouchableOpacity
                  style={[styles.paginationButton, currentPage === 1 && styles.paginationButtonDisabled, { borderColor: theme.colors.border }]}
                  onPress={goToPrevPage}
                  disabled={currentPage === 1}
                >
                  <Text style={[styles.paginationButtonText, { color: currentPage === 1 ? theme.colors.textSecondary : theme.colors.primary }]}>
                    ◀️
                    {/* Prev */}
                  </Text>
                </TouchableOpacity>

                <View style={styles.pageNumbers}>
                  {getPageNumbers().map(page => (
                    <TouchableOpacity
                      key={page}
                      style={[styles.pageNumberButton, currentPage === page && [styles.pageNumberButtonActive, { backgroundColor: theme.colors.primary }]]}
                      onPress={() => goToPage(page)}
                    >
                      <Text style={[styles.pageNumberText, { color: currentPage === page ? '#FFFFFF' : theme.colors.text }]}>{page}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <TouchableOpacity
                  style={[styles.paginationButton, currentPage === totalPages && styles.paginationButtonDisabled, { borderColor: theme.colors.border }]}
                  onPress={goToNextPage}
                  disabled={currentPage === totalPages}
                >
                  <Text style={[styles.paginationButtonText, { color: currentPage === totalPages ? theme.colors.textSecondary : theme.colors.primary }]}>
                    {/* Next  */}
                    ▶️
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </>
      )}

      <TouchableOpacity
        style={[styles.refreshButton, { backgroundColor: theme.colors.primary }]}
        onPress={loadLeaveRequests}
      >
        <Text style={styles.refreshText}>🔄 Refresh List</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    margin: 16,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  container: {
    padding: 16,
    borderRadius: 16,
    margin: 16,
  },
  header: {
    padding: 12,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 8,
  },
  recordsPerPageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  recordsPerPageLabel: {
    fontSize: 12,
    marginRight: 8,
  },
  recordsPerPageButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginHorizontal: 2,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  recordsPerPageButtonActive: {
    borderColor: 'transparent',
  },
  recordsPerPageText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#FFFFFF',

  },
  recordsPerPageTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  loadingText: {
    textAlign: 'center',
    fontSize: 16,
    padding: 20,
  },
  noDataContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  noDataEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  noDataText: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  noDataSubtext: {
    textAlign: 'center',
    fontSize: 14,
    opacity: 0.7,
  },
  verticalScroll: {
    maxHeight: 520, // keeps overall list area bounded (adjust as needed)
  },
  horizontalContainer: {
    paddingVertical: 16,
    paddingHorizontal: 12,
    gap: 12,
  },
  requestCard: {
    padding: 12,
    borderRadius: 12,
    marginRight: 12,
    borderLeftWidth: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 4,
    flexShrink: 0,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  typeContainer: { flex: 1 },
  leaveType: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  daysBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  daysText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    marginLeft: 8,
  },
  statusIcon: {
    fontSize: 12,
    marginRight: 6,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  datesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  dateItem: { flex: 1 },
  dateLabel: { fontSize: 12, fontWeight: '500', marginBottom: 2 },
  dateValue: { fontSize: 14, fontWeight: '600' },
  reasonContainer: { marginBottom: 12 },
  reasonLabel: { fontSize: 12, fontWeight: '500', marginBottom: 4 },
  reasonText: { fontSize: 14, lineHeight: 18 },
  footer: { borderTopWidth: 1, paddingTop: 8 },
  createdText: { fontSize: 11, fontStyle: 'italic' },

  // Pagination Styles
  paginationContainer: { padding: 12, borderTopWidth: 1 },
  paginationInfo: { alignItems: 'center', marginBottom: 8 },
  paginationText: { fontSize: 12, fontWeight: '500' },
  paginationControls: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  paginationButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    // minWidth: 80, 
    alignItems: 'center'
  },
  paginationButtonDisabled: { opacity: 0.5 },
  paginationButtonText: { fontSize: 12, fontWeight: '600' },
  pageNumbers: { flexDirection: 'row', alignItems: 'center' },
  pageNumberButton: { width: 32, height: 32, borderRadius: 6, alignItems: 'center', justifyContent: 'center', marginHorizontal: 2, borderWidth: 1, borderColor: '#E2E8F0' },
  pageNumberButtonActive: { borderColor: 'transparent' },
  pageNumberText: { fontSize: 12, fontWeight: '600' },
  refreshButton: { padding: 14, alignItems: 'center', borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.1)' },
  refreshText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
});

export default LeaveRequestsList;
