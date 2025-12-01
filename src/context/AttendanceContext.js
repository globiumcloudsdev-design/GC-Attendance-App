import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useEffect, useState } from 'react';

export const AttendanceContext = createContext();

export const AttendanceProvider = ({ children }) => {
  const [attendanceRecords, setAttendanceRecords] = useState([]);

  useEffect(() => {
    const loadAttendance = async () => {
      try {
        const storedRecords = await AsyncStorage.getItem('attendanceRecords');
        if (storedRecords) {
          setAttendanceRecords(JSON.parse(storedRecords));
        }
      } catch (error) {
        console.error('Error loading attendance:', error);
      }
    };
    loadAttendance();
  }, []);

  const addRecord = async (record) => {
    const newRecords = [...attendanceRecords, record];
    setAttendanceRecords(newRecords);
    try {
      await AsyncStorage.setItem('attendanceRecords', JSON.stringify(newRecords));
    } catch (error) {
      console.error('Error saving attendance:', error);
    }
  };

  const getTodaysCheckIns = () => {
    const today = new Date().toDateString();
    return attendanceRecords.filter(record => new Date(record.timestamp).toDateString() === today && record.status === 'check-in').length;
  };

  const getLastCheckInTime = () => {
    const checkIns = attendanceRecords.filter(record => record.status === 'check-in').sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    return checkIns.length > 0 ? checkIns[0].timestamp : null;
  };

  return (
    <AttendanceContext.Provider value={{ attendanceRecords, addRecord, getTodaysCheckIns, getLastCheckInTime }}>
      {children}
    </AttendanceContext.Provider>
  );
};


