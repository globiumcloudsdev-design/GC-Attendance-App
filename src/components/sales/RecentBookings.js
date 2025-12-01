// src/components/sales/RecentBookings.js
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const RecentBookings = ({ bookings = [], theme }) => {
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const getStatusColor = (status) => {
    switch ((status || '').toLowerCase()) {
      case 'completed':
      case 'confirmed':
        return '#10B981'; // green
      case 'pending':
        return '#F59E0B'; // amber
      case 'cancelled':
      case 'canceled':
        return '#EF4444'; // red
      case 'rescheduled':
        return '#6366F1'; // indigo
      default:
        return '#6B7280'; // gray
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const openBookingDetails = (booking) => {
    setSelectedBooking(booking);
    setModalVisible(true);
  };

  const closeModal = () => {
    setSelectedBooking(null);
    setModalVisible(false);
  };

  const renderBooking = ({ item }) => (
    <TouchableOpacity
      onPress={() => openBookingDetails(item)}
      activeOpacity={0.8}
      style={[styles.bookingCard, { backgroundColor: theme.colors.surface }]}
    >
      <View style={styles.bookingHeader}>
        <Text style={[styles.bookingId, { color: theme.colors.text }]}>
          #{item.bookingId}
        </Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.status) },
          ]}
        >
          <Text style={styles.statusText}>{(item.status || '').toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.bookingDetails}>
        <Text style={[styles.date, { color: theme.colors.textSecondary }]}>
          {formatDate(item.createdAt)}
        </Text>
        <Text style={[styles.customer, { color: theme.colors.textSecondary }]}>
          {item.formData?.firstName} {item.formData?.lastName}
        </Text>
      </View>

      {item.promoCode && (
        <Text style={[styles.promoCode, { color: theme.colors.textSecondary }]}>
          Promo: {item.promoCode}
        </Text>
      )}
    </TouchableOpacity>
  );

  const renderVehicle = ({ item, index }) => {
    const addServices = Array.isArray(item.additionalServices) ? item.additionalServices : [];
    return (
      <View style={[styles.vehicleCard, { borderColor: theme.colors.border }]}>
        <View style={styles.vehicleHeader}>
          <Text style={[styles.vehicleTitle, { color: theme.colors.text }]}>
            Vehicle {index + 1} — {item.vehicleType || '-'}
          </Text>
          <Text style={[styles.vehiclePkg, { color: theme.colors.primary }]}>
            {item.package || item.variant || '-'}
          </Text>
        </View>

        <View style={styles.vehicleRow}>
          <Text style={[styles.vLabel, { color: theme.colors.textSecondary }]}>Service:</Text>
          <Text style={[styles.vValue, { color: theme.colors.text }]}>{item.mainService || item.serviceType || '-'}</Text>
        </View>

        <View style={styles.vehicleRow}>
          <Text style={[styles.vLabel, { color: theme.colors.textSecondary }]}>Make / Model:</Text>
          <Text style={[styles.vValue, { color: theme.colors.text }]}>
            {item.vehicleMake || '-'} {item.vehicleModel ? ` / ${item.vehicleModel}` : ''}
          </Text>
        </View>

        <View style={styles.vehicleRow}>
          <Text style={[styles.vLabel, { color: theme.colors.textSecondary }]}>Year / Color:</Text>
          <Text style={[styles.vValue, { color: theme.colors.text }]}>
            {item.vehicleYear || '-'} {item.vehicleColor ? ` / ${item.vehicleColor}` : ''}
          </Text>
        </View>

        <View style={styles.vehicleRow}>
          <Text style={[styles.vLabel, { color: theme.colors.textSecondary }]}>Length:</Text>
          <Text style={[styles.vValue, { color: theme.colors.text }]}>{item.vehicleLength || '-'}</Text>
        </View>

        <View style={styles.vehicleRow}>
          <Text style={[styles.vLabel, { color: theme.colors.textSecondary }]}>Add. Services:</Text>
          <Text style={[styles.vValue, { color: theme.colors.text }]}>
            {addServices.length > 0 ? addServices.join(', ') : '-'}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
        Recent Sales ({bookings.length})
      </Text>

      {bookings.length === 0 ? (
        <Text style={[styles.noData, { color: theme.colors.textSecondary }]}>
          No recent Sales
        </Text>
      ) : (
        <FlatList
          data={bookings}
          renderItem={renderBooking}
          keyExtractor={(item) => item._id}
          scrollEnabled={false} // keep page scroll outer if needed
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Booking Details Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalContainer, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
                Booking Details
              </Text>
              <Pressable onPress={closeModal} hitSlop={8}>
                <Ionicons name="close" size={24} color={theme.colors.text} />
              </Pressable>
            </View>

            <ScrollView
              style={styles.modalBody}
              contentContainerStyle={{ paddingBottom: 24 }}
              showsVerticalScrollIndicator={false}

            >
              {selectedBooking ? (
                <>
                  {/* Booking basic info */}
                  <View style={styles.detailRow}>
                    <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Booking ID:</Text>
                    <Text style={[styles.value, { color: theme.colors.text }]}>{selectedBooking.bookingId}</Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Status:</Text>
                    <Text style={[styles.value, { color: getStatusColor(selectedBooking.status) }]}>
                      {(selectedBooking.status || '').toUpperCase()}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Scheduled:</Text>
                    <Text style={[styles.value, { color: theme.colors.text }]}>{selectedBooking.formData?.date || '-'}</Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Time Slot:</Text>
                    <Text style={[styles.value, { color: theme.colors.text }]}>{selectedBooking.formData?.timeSlot || '-'}</Text>
                  </View>

                  <View style={styles.sectionDivider(theme)} />

                  {/* Customer */}
                  <Text style={[styles.subTitle, { color: theme.colors.text }]}>Customer</Text>
                  <View style={styles.detailRow}>
                    <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Name:</Text>
                    <Text style={[styles.value, { color: theme.colors.text }]}>{selectedBooking.formData?.firstName} {selectedBooking.formData?.lastName}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Phone:</Text>
                    <Text style={[styles.value, { color: theme.colors.text }]}>{selectedBooking.formData?.phone || '-'}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Email:</Text>
                    <Text style={[styles.value, { color: theme.colors.text }]}>{selectedBooking.formData?.email || '-'}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Address:</Text>
                    <Text style={[styles.value, { color: theme.colors.text }]}>
                      {selectedBooking.formData?.address || '-'}, {selectedBooking.formData?.city || '-'} {selectedBooking.formData?.state ? `, ${selectedBooking.formData.state}` : ''} {selectedBooking.formData?.zip || ''}
                    </Text>
                  </View>

                  <View style={styles.sectionDivider(theme)} />

                  {/* Vehicles list */}
                  <Text style={[styles.subTitle, { color: theme.colors.text }]}>Vehicle(s)</Text>
                  <FlatList
                    data={selectedBooking.formData?.vehicleBookings || []}
                    renderItem={renderVehicle}
                    keyExtractor={(v, i) => v._id || v.id || String(i)}
                    style={{ marginBottom: 12 }}
                    contentContainerStyle={{ paddingBottom: 8 }}
                    showsVerticalScrollIndicator={true}
                    scrollEnabled={false}
                  />

                  <View style={styles.sectionDivider(theme)} />

                  {/* Pricing */}
                  <Text style={[styles.subTitle, { color: theme.colors.text }]}>Pricing</Text>
                  <View style={styles.detailRow}>
                    <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Total Price:</Text>
                    <Text style={[styles.value, { color: theme.colors.primary }]}>$ {selectedBooking.totalPrice?.toLocaleString() || '-'}</Text>
                  </View>

                  {selectedBooking.discountApplied && (
                    <>
                      <View style={styles.detailRow}>
                        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Discount:</Text>
                        <Text style={[styles.value, { color: theme.colors.success }]}>
                          {selectedBooking.discountPercent}% (− $ {((selectedBooking.totalPrice || 0) - (selectedBooking.discountedPrice || 0)).toLocaleString()})
                        </Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Final Price:</Text>
                        <Text style={[styles.value, { color: theme.colors.primary }]}>$ {selectedBooking.discountedPrice?.toLocaleString()}</Text>
                      </View>
                    </>
                  )}

                  {selectedBooking.promoCode && (
                    <View style={styles.detailRow}>
                      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Promo Code:</Text>
                      <Text style={[styles.value, { color: theme.colors.text }]}>{selectedBooking.promoCode}</Text>
                    </View>
                  )}

                  {selectedBooking.notes || selectedBooking.formData?.notes ? (
                    <>
                      <View style={styles.sectionDivider(theme)} />
                      <Text style={[styles.subTitle, { color: theme.colors.text }]}>Notes</Text>
                      <Text style={{ color: theme.colors.textSecondary, marginBottom: 8 }}>
                        {selectedBooking.notes || selectedBooking.formData?.notes}
                      </Text>
                    </>
                  ) : null}

                  <View style={styles.sectionDivider(theme)} />

                  <Text style={[styles.subtleText, { color: theme.colors.textSecondary }]}>Created: {formatDateTime(selectedBooking.createdAt)}</Text>
                  <Text style={[styles.subtleText, { color: theme.colors.textSecondary }]}>Submitted: {formatDateTime(selectedBooking.submittedAt)}</Text>
                  <Text style={[styles.subtleText, { color: theme.colors.textSecondary }]}>Updated: {formatDateTime(selectedBooking.updatedAt)}</Text>
                </>
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  noData: { textAlign: 'center', fontStyle: 'italic', padding: 20 },

  bookingCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  bookingHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  bookingId: { fontSize: 14, fontWeight: '600' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  statusText: { color: 'white', fontSize: 10, fontWeight: '700' },
  bookingDetails: { marginBottom: 6 },
  date: { fontSize: 12 },
  promoCode: { fontSize: 12, fontStyle: 'italic', marginBottom: 4 },
  customer: { fontSize: 12 },

  // modal
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 18 },
  modalContainer: { borderRadius: 14, padding: 16, maxHeight: '86%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  modalTitle: { fontSize: 18, fontWeight: '700' },
  modalBody: { marginTop: 8 },

  detailRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8, alignItems: 'flex-start' },
  label: { fontSize: 13, width: '40%' },
  value: { fontSize: 13, width: '58%', textAlign: 'right' },

  sectionDivider: (theme) => ({
    height: 1,
    backgroundColor: theme ? theme.colors.border : '#E5E7EB',
    marginVertical: 10,
    borderRadius: 2,
  }),

  subTitle: { fontSize: 15, fontWeight: '600', marginBottom: 6 },

  // vehicle card
  vehicleCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
    backgroundColor: 'transparent',
  },
  vehicleHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  vehicleTitle: { fontSize: 13, fontWeight: '700' },
  vehiclePkg: { fontSize: 12, fontWeight: '700' },
  vehicleRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  vLabel: { fontSize: 12, width: '40%' },
  vValue: { fontSize: 12, width: '58%', textAlign: 'right' },

  subtleText: { fontSize: 12, marginTop: 6 },
});

export default RecentBookings;
