import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState } from 'react';

export const LocationContext = createContext();

export const LocationProvider = ({ children }) => {
  const [officeLocation, setOfficeLocation] = useState({
    latitude: 24.96146, 
    longitude: 67.07115,
    address: "R-84, Sector 15-A/4, North Karachi, Karachi"
  });
  const [checkRadius, setCheckRadius] = useState(10); // meters

  // Load saved location from storage
  useEffect(() => {
    const loadOfficeLocation = async () => {
      try {
        const savedLocation = await AsyncStorage.getItem('officeLocation');
        if (savedLocation) {
          setOfficeLocation(JSON.parse(savedLocation));
        }
        
        const savedRadius = await AsyncStorage.getItem('checkRadius');
        if (savedRadius) {
          setCheckRadius(JSON.parse(savedRadius));
        }
      } catch (error) {
        console.error('Error loading office location:', error);
      }
    };
    loadOfficeLocation();
  }, []);

  // Update office location
  const updateOfficeLocation = async (newLocation) => {
    setOfficeLocation(newLocation);
    try {
      await AsyncStorage.setItem('officeLocation', JSON.stringify(newLocation));
    } catch (error) {
      console.error('Error saving office location:', error);
    }
  };

  // Update check radius
  const updateCheckRadius = async (newRadius) => {
    setCheckRadius(newRadius);
    try {
      await AsyncStorage.setItem('checkRadius', JSON.stringify(newRadius));
    } catch (error) {
      console.error('Error saving check radius:', error);
    }
  };

  return (
    <LocationContext.Provider value={{
      officeLocation,
      checkRadius,
      updateOfficeLocation,
      updateCheckRadius
    }}>
      {children}
    </LocationContext.Provider>
  );
};

// Custom hook for easy access
export const useOfficeLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useOfficeLocation must be used within LocationProvider');
  }
  return context;
};