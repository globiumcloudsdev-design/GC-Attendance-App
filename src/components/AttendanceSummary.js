// src/components/AttendanceSummary.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity } from 'react-native';
import { ThemeContext } from '../context/ThemeContext';

const { width: screenWidth } = Dimensions.get('window');

const AttendanceSummary = ({ monthlySummary, filter, attendanceHistory }) => {
  const { theme, isDarkMode } = React.useContext(ThemeContext);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(5);

  useEffect(() => {
    // Reset to first page when monthlySummary changes
    setCurrentPage(1);
  }, [monthlySummary]);

  const getMonthName = (monthNumber) => {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return months[monthNumber - 1] || '';
  };

  // Status colors based on your theme
  const getStatusColor = (status) => {
    switch (status) {
      case 'present': return theme.colors.success;
      case 'late': return '#F59E0B';    // Amber
      case 'absent': return theme.colors.error;
      case 'holiday': return '#8B5CF6'; // Purple
      case 'weekly_off': return theme.colors.textSecondary;
      case 'approved_leave':
      case 'leave': return '#EC4899';   // Pink
      default: return theme.colors.textSecondary;
    }
  };

  const getStatusBackgroundColor = (status) => {
    const color = getStatusColor(status);
    return isDarkMode ? color + '20' : color + '10'; // 20% opacity for dark, 10% for light
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'present': return '✅';
      case 'late': return '⏰';
      case 'absent': return '❌';
      case 'holiday': return '🎉';
      case 'weekly_off': return '🏖️';
      case 'approved_leave':
      case 'leave': return '📝';
      default: return '📅';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'present': return 'Present';
      case 'late': return 'Late';
      case 'absent': return 'Absent';
      case 'holiday': return 'Holiday';
      case 'weekly_off': return 'Weekly Off';
      case 'approved_leave': return 'Approved Leave';
      case 'leave': return 'Leave';
      default: return status;
    }
  };

  const formatTableDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-PK', {
      day: '2-digit',
      month: 'short'
    });
  };

  // Calculate statistics
  const calculateStats = () => {
    if (!monthlySummary?.records) return null;

    const records = monthlySummary.records;
    const present = records.filter(r => r.status === 'present').length;
    const late = records.filter(r => r.status === 'late').length;
    const absent = records.filter(r => r.status === 'absent').length;
    const holiday = records.filter(r => r.status === 'holiday').length;
    const weeklyOff = records.filter(r => r.status === 'weekly_off').length;
    const leave = records.filter(r => r.status === 'leave').length;

    const workingDays = records.filter(r =>
      !['holiday', 'weekly_off'].includes(r.status)
    ).length;

    const attendanceRate = workingDays > 0 ? (present / workingDays * 100).toFixed(1) : 0;

    return {
      present,
      late,
      absent,
      holiday,
      weeklyOff,
      leave,
      workingDays,
      totalDays: records.length,
      attendanceRate: parseFloat(attendanceRate)
    };
  };

  // Pagination calculations
  const getPaginatedRecords = () => {
    if (!monthlySummary?.records) return [];

    const startIndex = (currentPage - 1) * recordsPerPage;
    const endIndex = startIndex + recordsPerPage;
    return monthlySummary.records.slice(startIndex, endIndex);
  };

  const totalPages = monthlySummary?.records
    ? Math.ceil(monthlySummary.records.length / recordsPerPage)
    : 0;

  const stats = calculateStats();
  const paginatedRecords = getPaginatedRecords();

  const getPerformanceColor = (rate) => {
    if (rate >= 90) return theme.colors.success;
    if (rate >= 70) return '#F59E0B';
    return theme.colors.error;
  };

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
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      const startPage = Math.max(1, currentPage - 2);
      const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

      for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
      }
    }

    return pages;
  };

  return (
    <View style={[styles.summaryCard, {
      backgroundColor: theme.colors.card || theme.colors.surface,
      borderColor: theme.colors.border
    }]}>

      {/* Header with Filter Info */}
      <View style={styles.headerRow}>
        <Text style={[styles.summaryTitle, { color: theme.colors.text }]}>
          📊 Monthly Summary
        </Text>
        {filter && (
          <View style={styles.filterInfo}>
            <Text style={[styles.filterText, { color: theme.colors.primary }]}>
              {getMonthName(filter.month)} {filter.year}
            </Text>
          </View>
        )}
      </View>

      {monthlySummary ? (
        <>
          {/* Main Stats Grid */}
          <View style={styles.summaryGrid}>
            <View style={styles.summaryItem}>
              <View style={[styles.iconContainer, {
                backgroundColor: getStatusBackgroundColor('present')
              }]}>
                <Text style={[styles.iconText, { color: getStatusColor('present') }]}>
                  ✅
                </Text>
              </View>
              <Text style={[styles.summaryValue, { color: getStatusColor('present') }]}>
                {stats?.present || 0}
              </Text>
              <Text style={[styles.summaryLabel, { color: theme.colors.textSecondary }]}>
                Present
              </Text>
            </View>

            <View style={styles.summaryItem}>
              <View style={[styles.iconContainer, {
                backgroundColor: getStatusBackgroundColor('late')
              }]}>
                <Text style={[styles.iconText, { color: getStatusColor('late') }]}>
                  ⏰
                </Text>
              </View>
              <Text style={[styles.summaryValue, { color: getStatusColor('late') }]}>
                {stats?.late || 0}
              </Text>
              <Text style={[styles.summaryLabel, { color: theme.colors.textSecondary }]}>
                Late
              </Text>
            </View>

            <View style={styles.summaryItem}>
              <View style={[styles.iconContainer, {
                backgroundColor: getStatusBackgroundColor('absent')
              }]}>
                <Text style={[styles.iconText, { color: getStatusColor('absent') }]}>
                  ❌
                </Text>
              </View>
              <Text style={[styles.summaryValue, { color: getStatusColor('absent') }]}>
                {stats?.absent || 0}
              </Text>
              <Text style={[styles.summaryLabel, { color: theme.colors.textSecondary }]}>
                Absent
              </Text>
            </View>
          </View>

          {/* Additional Detailed Stats */}
          <View style={[styles.additionalStats, {
            borderTopColor: theme.colors.border
          }]}>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                  Working Days:
                </Text>
                <Text style={[styles.statValue, { color: theme.colors.text }]}>
                  {stats?.workingDays || 0}
                </Text>
              </View>

              <View style={styles.statItem}>
                <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                  Total Days:
                </Text>
                <Text style={[styles.statValue, { color: theme.colors.text }]}>
                  {stats?.totalDays || 0}
                </Text>
              </View>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                  Attendance Rate:
                </Text>
                <Text style={[styles.statValue, {
                  color: getPerformanceColor(stats?.attendanceRate || 0),
                  fontWeight: 'bold'
                }]}>
                  {stats?.attendanceRate || 0}%
                </Text>
              </View>

              <View style={styles.statItem}>
                <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                  Holidays:
                </Text>
                <Text style={[styles.statValue, { color: getStatusColor('holiday') }]}>
                  {stats?.holiday || 0}
                </Text>
              </View>
            </View>
            {/* Extended Stats Row */}
            <View style={styles.statsRow}>
              {/* <View style={styles.statItem}>
                <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                  Overtime Hours:
                </Text>
                <Text style={[styles.statValue, { color: theme.colors.success }]}>
                  {monthlySummary?.summary?.overtimeHours
                    ? `${monthlySummary.summary.overtimeHours} hrs`
                    : '0 hrs'}
                </Text>
              </View> */}

              <View style={styles.statItem}>
                <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                  Total Late Minutes:
                </Text>
                <Text style={[styles.statValue, { color: '#F59E0B' }]}>
                  {monthlySummary?.summary?.totalLateMinutes
                    ? `${monthlySummary.summary.totalLateMinutes} min`
                    : '0 min'}
                </Text>
              </View>
            </View>
          </View>

          {/* Attendance Table */}
          {monthlySummary.records && monthlySummary.records.length > 0 && (
            <View style={[styles.tableContainer, {
              borderTopColor: theme.colors.border
            }]}>
              <View style={styles.tableHeaderRow}>
                <Text style={[
                  styles.tableTitle,
                  { color: theme.colors.text, fontSize: theme.fontSizes.small }
                ]}>
                  📋 Daily Attendance Records
                </Text>

                <Text style={[
                  styles.recordCount,
                  { color: theme.colors.textSecondary, fontSize: theme.fontSizes.small }
                ]}>
                  {monthlySummary.records.length} records
                </Text>
              </View>


              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.tableScrollView}
              >
                <View style={styles.table}>
                  {/* Table Header */}
                  <View style={[styles.tableHeader, {
                    backgroundColor: isDarkMode ? theme.colors.surface : '#F9FAFB'
                  }]}>
                    <Text style={[styles.headerCell, styles.dateCell, { color: theme.colors.text }]}>Date</Text>
                    <Text style={[styles.headerCell, styles.dayCell, { color: theme.colors.text }]}>Day</Text>
                    <Text style={[styles.headerCell, styles.timeCell, { color: theme.colors.text }]}>Check In</Text>
                    <Text style={[styles.headerCell, styles.timeCell, { color: theme.colors.text }]}>Check Out</Text>
                    <Text style={[styles.headerCell, styles.statusCell, { color: theme.colors.text }]}>Status</Text>
                    <Text style={[styles.headerCell, styles.remarksCell, { color: theme.colors.text }]}>Remarks</Text>
                  </View>

                  {/* Table Rows */}
                  <ScrollView
                    style={styles.tableBodyScroll}
                    showsVerticalScrollIndicator={true}
                  >
                    {paginatedRecords.map((record, index) => {
                      const globalIndex = (currentPage - 1) * recordsPerPage + index;
                      return (
                        <View
                          key={globalIndex}
                          style={[
                            styles.tableRow,
                            {
                              backgroundColor: globalIndex % 2 === 0
                                ? (isDarkMode ? theme.colors.background + '20' : 'rgba(249, 250, 251, 0.5)')
                                : 'transparent'
                            }
                          ]}
                        >
                          <Text style={[styles.tableCell, styles.dateCell, { color: theme.colors.text }]}>
                            {formatTableDate(record.date)}
                          </Text>
                          <Text style={[styles.tableCell, styles.dayCell, { color: theme.colors.text }]}>
                            {record.day}
                          </Text>
                          <Text style={[styles.tableCell, styles.timeCell, {
                            color: record.checkInTime ? theme.colors.text : theme.colors.textSecondary,
                            fontFamily: 'monospace'
                          }]}>
                            {record.checkInTime || '--:--'}
                          </Text>
                          <Text style={[styles.tableCell, styles.timeCell, {
                            color: record.checkOutTime ? theme.colors.text : theme.colors.textSecondary,
                            fontFamily: 'monospace'
                          }]}>
                            {record.checkOutTime || '--:--'}
                          </Text>
                          <View style={[styles.tableCell, styles.statusCell]}>
                            <View style={[
                              styles.statusBadge,
                              {
                                backgroundColor: getStatusBackgroundColor(record.status),
                                borderColor: getStatusColor(record.status)
                              }
                            ]}>
                              <Text style={styles.statusIcon}>
                                {getStatusIcon(record.status)}
                              </Text>
                              <Text style={[
                                styles.statusText,
                                { color: getStatusColor(record.status) }
                              ]}>
                                {getStatusText(record.status)}
                              </Text>
                            </View>
                          </View>
                          <Text style={[styles.tableCell, styles.remarksCell, {
                            color: theme.colors.textSecondary
                          }]}>
                            {record.remarks || '-'}
                          </Text>
                        </View>
                      );
                    })}
                  </ScrollView>
                </View>
              </ScrollView>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <View style={[styles.paginationContainer, { borderTopColor: theme.colors.border }]}>
                  <View style={styles.paginationInfo}>
                    <Text style={[styles.paginationText, { color: theme.colors.textSecondary }]}>
                      Showing {((currentPage - 1) * recordsPerPage) + 1} to {Math.min(currentPage * recordsPerPage, monthlySummary.records.length)} of {monthlySummary.records.length} records
                    </Text>
                  </View>

                  <View style={styles.paginationControls}>
                    {/* Previous Button */}
                    <TouchableOpacity
                      style={[
                        styles.paginationButton,
                        currentPage === 1 && styles.paginationButtonDisabled,
                        { borderColor: theme.colors.border }
                      ]}
                      onPress={goToPrevPage}
                      disabled={currentPage === 1}
                    >
                      <Text style={[
                        styles.paginationButtonText,
                        { color: currentPage === 1 ? theme.colors.textSecondary : theme.colors.primary }
                      ]}>
                        ◀️ 
                        {/* Prev */}
                      </Text>
                    </TouchableOpacity>

                    {/* Page Numbers */}
                    <View style={styles.pageNumbers}>
                      {getPageNumbers().map(page => (
                        <TouchableOpacity
                          key={page}
                          style={[
                            styles.pageNumberButton,
                            currentPage === page && [styles.pageNumberButtonActive, { backgroundColor: theme.colors.primary }]
                          ]}
                          onPress={() => goToPage(page)}
                        >
                          <Text style={[
                            styles.pageNumberText,
                            { color: currentPage === page ? '#FFFFFF' : theme.colors.text }
                          ]}>
                            {page}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>

                    {/* Next Button */}
                    <TouchableOpacity
                      style={[
                        styles.paginationButton,
                        currentPage === totalPages && styles.paginationButtonDisabled,
                        { borderColor: theme.colors.border }
                      ]}
                      onPress={goToNextPage}
                      disabled={currentPage === totalPages}
                    >
                      <Text style={[
                        styles.paginationButtonText,
                        { color: currentPage === totalPages ? theme.colors.textSecondary : theme.colors.primary }
                      ]}>
                        {/* Next */}
                         ▶️
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>
          )}
        </>
      ) : attendanceHistory ? (
        // Fallback for history view
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryNumber, { color: theme.colors.primary }]}>
              {attendanceHistory.length}
            </Text>
            <Text style={[styles.summaryLabel, { color: theme.colors.textSecondary }]}>
              Total Records
            </Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryNumber, { color: theme.colors.success }]}>
              {attendanceHistory.filter(a => a.checkOutTime).length}
            </Text>
            <Text style={[styles.summaryLabel, { color: theme.colors.textSecondary }]}>
              Completed
            </Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryNumber, { color: '#F59E0B' }]}>
              {attendanceHistory.filter(a => a.isLate).length}
            </Text>
            <Text style={[styles.summaryLabel, { color: theme.colors.textSecondary }]}>
              Late Days
            </Text>
          </View>
        </View>
      ) : (
        <View style={styles.noDataContainer}>
          <Text style={[styles.noDataEmoji, { color: theme.colors.textSecondary }]}>
            📭
          </Text>
          <Text style={[styles.noDataText, { color: theme.colors.textSecondary }]}>
            No attendance data available
          </Text>
          <Text style={[styles.noDataSubtext, { color: theme.colors.textSecondary }]}>
            Select a month to view attendance records
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  summaryCard: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
  },
  filterInfo: {
    alignItems: 'flex-end',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
  },
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  iconText: {
    fontSize: 20,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  summaryNumber: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    textAlign: 'center',
    fontWeight: '500',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  additionalStats: {
    marginTop: 10,
    paddingTop: 20,
    borderTopWidth: 1,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statItem: {
    flex: 1,
  },
  statLabel: {
    fontSize: 14,
    marginBottom: 4,
    fontWeight: '500',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  tableContainer: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  tableTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  tableInfo: {
    alignItems: 'flex-end',
  },
  recordCount: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 8,
  },
  recordsPerPageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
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
    color: '#FFFFFF',
    fontWeight: '500',
  },
  recordsPerPageTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  tableScrollView: {
    borderRadius: 8,
  },
  table: {
    minWidth: Math.max(screenWidth - 80, 650),
    borderRadius: 8,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 14,
    paddingHorizontal: 12,
  },
  headerCell: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  tableBodyScroll: {
    maxHeight: 300,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 12,
    alignItems: 'center',
    minHeight: 50,
  },
  tableCell: {
    fontSize: 12,
    textAlign: 'center',
    paddingHorizontal: 4,
  },
  // Fixed column widths
  dateCell: {
    width: 70,
  },
  dayCell: {
    width: 50,
  },
  timeCell: {
    width: 80,
  },
  statusCell: {
    width: 120,
  },
  remarksCell: {
    width: 150,
    textAlign: 'left',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    alignSelf: 'center',
  },
  statusIcon: {
    fontSize: 10,
    marginRight: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  // Pagination Styles
  paginationContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
  },
  paginationInfo: {
    alignItems: 'center',
    marginBottom: 12,
  },
  paginationText: {
    fontSize: 12,
    fontWeight: '500',
  },
  paginationControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  paginationButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    // minWidth: 80,
    alignItems: 'center',
  },
  paginationButtonDisabled: {
    opacity: 0.5,
  },
  paginationButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  pageNumbers: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pageNumberButton: {
    width: 32,
    height: 32,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 2,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pageNumberButtonActive: {
    borderColor: 'transparent',
  },
  pageNumberText: {
    fontSize: 12,
    fontWeight: '600',
  },
  noDataContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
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
});

export default AttendanceSummary;