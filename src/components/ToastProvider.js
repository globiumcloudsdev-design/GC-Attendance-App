// src/components/ToastProvider.js
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ThemeContext } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

const ToastContext = createContext(null);

// Module-level toast helper that screens can import and call directly: toast.success(...)
export const toast = {
	show: (/*...*/) => {},
	success: (/*...*/) => {},
	error: (/*...*/) => {},
	info: (/*...*/) => {},
	hideAll: () => {},
};

export const ToastProvider = ({ children }) => {
	const { theme } = useContext(ThemeContext);
	const [toasts, setToasts] = useState([]);

	// Keep refs to avoid recreating functions
	const toastsRef = useRef([]);
	toastsRef.current = toasts;

	const show = (options) => {
		const id = `${Date.now()}_${Math.floor(Math.random() * 1000)}`;
		const toastItem = {
			id,
			type: options.type || 'info',
			title: options.title || '',
			message: options.message || '',
			duration: typeof options.duration === 'number' ? options.duration : 3500,
		};

		setToasts(prev => [toastItem, ...prev]);

		// auto remove
		if (toastItem.duration > 0) {
			setTimeout(() => {
				remove(id);
			}, toastItem.duration + 100); // small buffer
		}
		return id;
	};

	const remove = (id) => {
		setToasts(prev => prev.filter(t => t.id !== id));
	};

	const hideAll = () => setToasts([]);

	// Expose helper functions on module-level `toast` so other modules can call toast.success(...)
	useEffect(() => {
		toast.show = ({ title, message, type = 'info', duration = 3500 }) => show({ title, message, type, duration });
		toast.success = (message, title = 'Success', duration = 3500) => show({ title, message, type: 'success', duration });
		toast.error = (message, title = 'Error', duration = 4000) => show({ title, message, type: 'error', duration });
		toast.info = (message, title = 'Info', duration = 3000) => show({ title, message, type: 'info', duration });
		toast.hideAll = hideAll;
	}, []);

	return (
		<ToastContext.Provider value={{ show, remove, hideAll }}>
			{children}
			<View pointerEvents="box-none" style={styles.container}>
				{toasts.map((t, index) => (
					<Toast key={t.id} item={t} onClose={() => remove(t.id)} theme={theme} index={index} />
				))}
			</View>
		</ToastContext.Provider>
	);
};

export const useToast = () => {
	return useContext(ToastContext);
};

const TYPE_COLORS = {
	success: '#4CAF50',
	error: '#F44336',
	warning: '#FF9800',
	info: '#2196F3',
};

const Toast = ({ item, onClose, theme, index }) => {
	const translateY = useRef(new Animated.Value(30)).current;
	const opacity = useRef(new Animated.Value(0)).current;

	useEffect(() => {
		Animated.parallel([
			Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true }),
			Animated.spring(translateY, { toValue: 0, friction: 8, useNativeDriver: true }),
		]).start();

		return () => {
			// nothing
		};
	}, []);

	const handleClose = () => {
		Animated.parallel([
			Animated.timing(opacity, { toValue: 0, duration: 160, useNativeDriver: true }),
			Animated.timing(translateY, { toValue: 20, duration: 160, useNativeDriver: true }),
		]).start(() => onClose && onClose());
	};

	const bgColor = (TYPE_COLORS[item.type] || theme?.colors?.primary || '#333') + 'F0';
	const borderColor = TYPE_COLORS[item.type] || theme?.colors?.primary || '#333';

	return (
		<Animated.View
			style={[
				styles.toast,
				{
					transform: [{ translateY }],
					opacity,
					backgroundColor: theme?.colors?.card || '#fff',
					borderColor,
				},
				{ bottom: 20 + index * 72 },
			]}
		>
			<View style={styles.leftAccentContainer} pointerEvents="none">
				<View style={[styles.leftAccent, { backgroundColor: borderColor }]} />
			</View>

			<View style={styles.content}>
				{item.title ? <Text style={[styles.title, { color: theme?.colors?.text || '#111' }]}>{item.title}</Text> : null}
				<Text style={[styles.message, { color: theme?.colors?.textSecondary || '#666' }]}>{item.message}</Text>
			</View>

			<TouchableOpacity onPress={handleClose} style={styles.closeButton} accessibilityLabel="Dismiss">
				<Text style={[styles.closeText, { color: borderColor }]}>✖</Text>
			</TouchableOpacity>
		</Animated.View>
	);
};

const styles = StyleSheet.create({
	container: {
		position: 'absolute',
		left: 0,
		right: 0,
		bottom: 0,
		alignItems: 'center',
		paddingHorizontal: 12,
		elevation: 100,
	},
	toast: {
		position: 'absolute',
		width: Math.min(420, width - 40),
		borderRadius: 12,
		borderWidth: 1,
		paddingVertical: 12,
		paddingHorizontal: 14,
		flexDirection: 'row',
		alignItems: 'center',
		shadowColor: '#000',
		shadowOffset: { width: 0, height: 6 },
		shadowOpacity: 0.12,
		shadowRadius: 12,
		elevation: 6,
	},
	leftAccentContainer: { marginRight: 10 },
	leftAccent: { width: 6, height: 46, borderRadius: 4 },
	content: { flex: 1 },
	title: { fontSize: 15, fontWeight: '700', marginBottom: 6 },
	message: { fontSize: 13, lineHeight: 18 },
	closeButton: { marginLeft: 12, padding: 6 },
	closeText: { fontSize: 14, fontWeight: '700' },
});

export default ToastProvider;
