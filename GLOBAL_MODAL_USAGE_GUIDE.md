// 🎯 GlobalModal Component - Usage Examples & Documentation
// File: src/components/GlobalModal.js

/**
 * ============================================
 * GLOBAL MODAL COMPONENT - COMPLETE GUIDE
 * ============================================
 * 
 * A reusable, customizable modal component that can be used
 * throughout the entire application for alerts, confirmations,
 * notifications, and custom dialogs.
 * 
 * ============================================
 */

// ============================================
// BASIC USAGE EXAMPLES
// ============================================

// Example 1: Simple Info Modal
// ------------------------------
import GlobalModal from '../components/GlobalModal';

const [modalVisible, setModalVisible] = useState(false);

<GlobalModal
  visible={modalVisible}
  onClose={() => setModalVisible(false)}
  title="Information"
  message="This is a simple information message."
  type="info"
/>


// Example 2: Success Modal
// ------------------------------
<GlobalModal
  visible={successModalVisible}
  onClose={() => setSuccessModalVisible(false)}
  title="Success!"
  message="Your data has been saved successfully."
  type="success"
  icon="✅"
/>


// Example 3: Error Modal
// ------------------------------
<GlobalModal
  visible={errorModalVisible}
  onClose={() => setErrorModalVisible(false)}
  title="Error Occurred"
  message="Unable to complete the operation. Please try again."
  type="error"
  icon="❌"
/>


// Example 4: Warning Modal
// ------------------------------
<GlobalModal
  visible={warningModalVisible}
  onClose={() => setWarningModalVisible(false)}
  title="Warning"
  message="This action cannot be undone. Are you sure you want to continue?"
  type="warning"
  icon="⚠️"
/>


// ============================================
// ADVANCED USAGE WITH CUSTOM BUTTONS
// ============================================

// Example 5: Confirmation Dialog with Two Buttons
// ------------------------------------------------
<GlobalModal
  visible={confirmModalVisible}
  onClose={() => setConfirmModalVisible(false)}
  title="Confirm Delete"
  message="Are you sure you want to delete this item? This action cannot be undone."
  type="error"
  icon="🗑️"
  showCloseButton={false}
  buttons={[
    {
      text: 'Cancel',
      icon: '❌',
      color: '#6c757d',
      onPress: () => console.log('Cancelled'),
    },
    {
      text: 'Delete',
      icon: '🗑️',
      color: '#dc3545',
      onPress: () => {
        // Perform delete operation
        console.log('Deleted');
      },
    },
  ]}
/>


// Example 6: Multi-Button Modal (Active Leave Example)
// -----------------------------------------------------
const [activeLeaveDetails, setActiveLeaveDetails] = useState(null);

<GlobalModal
  visible={activeLeaveModalVisible}
  onClose={() => setActiveLeaveModalVisible(false)}
  title="Active Leave Found"
  message={`You already have an approved leave from ${startDate} to ${endDate}.
  
Leave Type: ${leaveType}
Reason: ${reason}

You cannot request another leave until your current leave ends.`}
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


// Example 7: Single Action Button
// ---------------------------------
<GlobalModal
  visible={singleButtonModalVisible}
  onClose={() => setSingleButtonModalVisible(false)}
  title="Welcome!"
  message="Thank you for joining our platform. Get started by completing your profile."
  type="success"
  icon="🎉"
  buttons={[
    {
      text: 'Complete Profile',
      icon: '👤',
      color: '#4CAF50',
      onPress: () => {
        navigation.navigate('Profile');
      },
    },
  ]}
/>


// Example 8: Custom Close Button Text
// ------------------------------------
<GlobalModal
  visible={customCloseModalVisible}
  onClose={() => setCustomCloseModalVisible(false)}
  title="Terms & Conditions"
  message="Please read and accept our terms and conditions to continue."
  type="info"
  closeButtonText="I Understand"
/>


// Example 9: No Close on Backdrop Press
// --------------------------------------
<GlobalModal
  visible={noBackdropCloseModalVisible}
  onClose={() => setNoBackdropCloseModalVisible(false)}
  title="Important Notice"
  message="Please complete this action before proceeding."
  type="warning"
  onBackdropPress={() => {
    // Do nothing or show alert
    Alert.alert('Please close using the button');
  }}
/>


// ============================================
// PROPS REFERENCE
// ============================================

/**
 * @prop {boolean} visible - Controls modal visibility
 * @prop {function} onClose - Called when modal needs to close
 * @prop {string} title - Modal title text (default: 'Notification')
 * @prop {string} message - Modal message/description text
 * @prop {string} icon - Custom emoji/icon for the modal header
 * @prop {string} type - Modal type: 'success' | 'error' | 'warning' | 'info'
 *                       Determines color scheme and default icon
 * @prop {array} buttons - Array of button objects:
 *   - text: Button label text
 *   - icon: Optional emoji/icon for button
 *   - color: Button background color (hex)
 *   - onPress: Function to call on press
 *   - closeOnPress: Whether to auto-close modal (default: true)
 * @prop {string} closeButtonText - Text for default close button
 * @prop {boolean} showCloseButton - Show default close button (default: true)
 * @prop {function} onBackdropPress - Custom handler for backdrop press
 */


// ============================================
// TYPE COLOR REFERENCE
// ============================================
/*
  success: '#4CAF50' (Green) → ✅
  error:   '#F44336' (Red)   → ❌
  warning: '#FF9800' (Orange) → ⚠️
  info:    '#2196F3' (Blue)  → ℹ️
*/


// ============================================
// REAL-WORLD USAGE SCENARIOS
// ============================================

// Scenario 1: Check-in Success
<GlobalModal
  visible={checkInSuccessVisible}
  onClose={() => setCheckInSuccessVisible(false)}
  title="Check-In Successful"
  message="You have successfully checked in at 9:00 AM. Have a productive day!"
  type="success"
  icon="✅"
/>

// Scenario 2: Location Out of Range
<GlobalModal
  visible={outOfRangeVisible}
  onClose={() => setOutOfRangeVisible(false)}
  title="Out of Range"
  message="You must be within 50 meters of the office to check in. Current distance: 150m"
  type="error"
  icon="📍"
/>

// Scenario 3: Shift Not Assigned
<GlobalModal
  visible={noShiftVisible}
  onClose={() => setNoShiftVisible(false)}
  title="No Shift Assigned"
  message="You don't have a shift assigned yet. Please contact your manager."
  type="warning"
  icon="⏰"
  buttons={[
    {
      text: 'Contact Support',
      icon: '📞',
      color: '#2196F3',
      onPress: () => navigation.navigate('Support'),
    },
    {
      text: 'Close',
      icon: '✖',
      color: '#6c757d',
      onPress: () => {},
    },
  ]}
/>

// Scenario 4: Network Error
<GlobalModal
  visible={networkErrorVisible}
  onClose={() => setNetworkErrorVisible(false)}
  title="Network Error"
  message="Unable to connect to the server. Please check your internet connection and try again."
  type="error"
  icon="🌐"
  buttons={[
    {
      text: 'Retry',
      icon: '🔄',
      color: '#4CAF50',
      onPress: () => retryOperation(),
      closeOnPress: false, // Don't close on retry
    },
    {
      text: 'Cancel',
      icon: '❌',
      color: '#dc3545',
      onPress: () => {},
    },
  ]}
/>

// ============================================
// INTEGRATION IN ANY SCREEN
// ============================================

// Step 1: Import the component
import GlobalModal from '../components/GlobalModal';

// Step 2: Add state for modal visibility
const [modalVisible, setModalVisible] = useState(false);
const [modalData, setModalData] = useState({
  title: '',
  message: '',
  type: 'info',
});

// Step 3: Function to show modal
const showModal = (title, message, type = 'info') => {
  setModalData({ title, message, type });
  setModalVisible(true);
};

// Step 4: Render the modal
<GlobalModal
  visible={modalVisible}
  onClose={() => setModalVisible(false)}
  title={modalData.title}
  message={modalData.message}
  type={modalData.type}
/>

// Step 5: Use it anywhere
showModal('Success', 'Operation completed successfully!', 'success');
showModal('Error', 'Something went wrong!', 'error');

// ============================================
// END OF DOCUMENTATION
// ============================================
