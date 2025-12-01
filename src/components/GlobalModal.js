// src/components/GlobalModal.js
import React, { useContext } from 'react';
import {
    Dimensions,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { ThemeContext } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

const GlobalModal = ({
  visible,
  onClose,
  title = 'Notification',
  message = '',
  icon = '⚠️',
  type = 'info', // 'success', 'error', 'warning', 'info'
  buttons = [],
  closeButtonText = 'Close',
  showCloseButton = true,
  onBackdropPress = null,
}) => {
  const { theme } = useContext(ThemeContext);

  // Type-based colors
  const getTypeColor = () => {
    switch (type) {
      case 'success':
        return '#4CAF50';
      case 'error':
        return '#F44336';
      case 'warning':
        return '#FF9800';
      case 'info':
        return '#2196F3';
      default:
        return theme.colors.primary;
    }
  };

  // Type-based icons
  const getTypeIcon = () => {
    if (icon !== '⚠️') return icon; // Custom icon provided
    
    switch (type) {
      case 'success':
        return '✅';
      case 'error':
        return '❌';
      case 'warning':
        return '⚠️';
      case 'info':
        return 'ℹ️';
      default:
        return '💬';
    }
  };

  const handleBackdropPress = () => {
    if (onBackdropPress) {
      onBackdropPress();
    } else if (showCloseButton) {
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={handleBackdropPress}
      >
        <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()}>
          <View style={[styles.modalContainer, { backgroundColor: theme.colors.background }]}>
            {/* Icon */}
            <View style={[styles.iconContainer, { backgroundColor: getTypeColor() + '20' }]}>
              <Text style={styles.icon}>{getTypeIcon()}</Text>
            </View>

            {/* Title */}
            <Text style={[styles.title, { color: theme.colors.text }]}>
              {title}
            </Text>

            {/* Message */}
            <Text style={[styles.message, { color: theme.colors.textSecondary }]}>
              {message}
            </Text>

            {/* Custom Buttons */}
            {buttons.length > 0 && (
              <View style={styles.customButtonsContainer}>
                {buttons.map((button, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.customButton,
                      {
                        backgroundColor: button.color || theme.colors.primary,
                        flex: buttons.length > 1 ? 1 : 0,
                        minWidth: buttons.length === 1 ? '100%' : undefined,
                      },
                    ]}
                    onPress={() => {
                      if (button.onPress) button.onPress();
                      if (button.closeOnPress !== false) onClose();
                    }}
                  >
                    <Text style={styles.customButtonText}>
                      {button.icon && `${button.icon} `}{button.text}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Default Close Button */}
            {showCloseButton && buttons.length === 0 && (
              <TouchableOpacity
                style={[styles.closeButton, { backgroundColor: getTypeColor() }]}
                onPress={onClose}
              >
                <Text style={styles.closeButtonText}>{closeButtonText}</Text>
              </TouchableOpacity>
            )}
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: width - 60,
    maxWidth: 400,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  iconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  icon: {
    fontSize: 40,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 24,
  },
  customButtonsContainer: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginBottom: 10,
  },
  customButton: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  closeButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default GlobalModal;
