import * as Location from 'expo-location';

// Haversine formula to calculate distance in meters
export const getDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

export const getCurrentLocation = async () => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      throw new Error('Location permission denied');
    }
    const location = await Location.getCurrentPositionAsync({});
    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    };
  } catch (error) {
    console.error('Error getting location:', error);
    throw error;
  }
};

// NEW: Reverse Geocoding function with timeout handling
export const getAddressFromCoords = async (latitude, longitude) => {
  try {
    // Add timeout to prevent hanging
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Geocoding timeout')), 3000)
    );
    
    const geocodePromise = Location.reverseGeocodeAsync({
      latitude,
      longitude
    });
    
    // Race between geocoding and timeout
    const address = await Promise.race([geocodePromise, timeoutPromise]);
    
    if (address && address.length > 0) {
      const firstAddress = address[0];
      // Format address nicely
      const formattedAddress = [
        firstAddress.street,
        firstAddress.district,
        firstAddress.city,
        firstAddress.region,
        firstAddress.country
      ].filter(Boolean).join(', ');
      
      return formattedAddress || 'Address not available';
    }
    return 'Address not found';
  } catch (error) {
    // Log error but don't crash
    console.log('⚠️ Address fetch failed (using coordinates instead):', error.message);
    // Return coordinates as fallback
    return `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
  }
};