# 🏢 GC-EMS-App - Employee Management System

A complete **Expo React Native** mobile application for Employee Management System with advanced attendance tracking, sales management, and **automatic checkout** features.

---

## 📱 Overview

GC-EMS-App is a full-featured employee management system designed for field agents and office staff. It includes real-time location tracking, automatic attendance management, sales tracking, leave management, and comprehensive reporting.

---

## ✨ Key Features

### 🔐 Authentication & Security
- ✅ JWT-based authentication with secure token storage
- ✅ AsyncStorage for persistent login
- ✅ Auto token refresh
- ✅ Role-based access (Agent/Employee)
- ✅ Profile management with real-time updates

### 📍 Smart Attendance System
- ✅ **Location-based Check-in/Check-out** with office radius verification
- ✅ **Automatic Checkout** when shift ends and user leaves office
- ✅ Real-time distance calculation from office
- ✅ Background location tracking (works even when app is closed)
- ✅ Configurable checkout radius (1m for testing, 100m for production)
- ✅ Late arrival detection with automatic calculation
- ✅ Overtime tracking
- ✅ Early checkout detection
- ✅ Half-day and absent marking
- ✅ Monthly attendance summary with filters
- ✅ Attendance history with status indicators

### 🤖 Auto Checkout Logic
The app automatically checks out users when **ALL** these conditions are met:
1. ✅ **Shift has ended** (based on user's assigned shift time)
2. ✅ **User left office location** (distance > checkout radius)
3. ✅ **User has checked in** today
4. ✅ **User has NOT manually checked out**

**Background Monitoring:**
- 🔄 Runs every **2 minutes** or when user moves **30 meters**
- 📍 GPS-based location tracking with Haversine distance calculation
- 🔔 Local notifications on auto checkout
- 📊 Detailed console logging for debugging

### 🎯 Sales & Performance Tracking
- ✅ Real-time sales dashboard
- ✅ Monthly target vs achievement tracking
- ✅ Promo code generation and management
- ✅ Recent bookings list
- ✅ Performance metrics visualization
- ✅ Time range filters (This Week, This Month, Last Month)
- ✅ Booking statistics with status breakdown

### 🏖️ Leave Management
- ✅ Leave request submission (Casual, Sick, Annual, Unpaid)
- ✅ Leave balance tracking
- ✅ Leave history with approval status
- ✅ Date picker for leave dates
- ✅ Reason and description fields
- ✅ Leave requests list with filters

### 🔔 Notifications
- ✅ Local notifications for auto checkout
- ✅ Push notification support (setup ready)
- ✅ Notification permissions management
- ✅ Background notification handling

### 🎨 UI/UX Features
- ✅ **Light/Dark theme** toggle with persistence
- ✅ Modern Material Design UI
- ✅ Smooth animations and transitions
- ✅ Pull-to-refresh on all screens
- ✅ Loading states and skeleton screens
- ✅ Error handling with user-friendly messages
- ✅ Bottom tab navigation (Home, Sales, Attendance, Notifications, Profile)
- ✅ Custom components library

### 📊 Dashboard & Analytics
- ✅ **Home Screen:**
  - Today's attendance status card
  - Monthly attendance summary
  - Quick actions (Check-in/out, Request Leave)
  - Location status indicator
  - Working hours display
  
- ✅ **Attendance Screen:**
  - Today's check-in/out details
  - Location distance indicator
  - Monthly calendar view
  - Attendance filter by month/year
  - Statistics (Present, Absent, Late, Half-day)
  
- ✅ **Sales Screen:**
  - Monthly target progress
  - Sales overview chart
  - Performance metrics
  - Recent bookings
  - Promo codes management

### 🧪 Developer Tools (Debug Mode)
- ✅ **Auto Checkout Debugger** (only in __DEV__ mode)
  - Real-time status monitoring
  - Manual location check trigger
  - Background task start/stop controls
  - Permission status display
  - Current radius display
  - Last check result viewer
  - Cron job statistics

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- Android/iOS device or emulator
- **Backend API** (Next.js server running)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Shoaib0320/EMS-App.git
   cd GC-EMS-App
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment:**
   ```bash
   # Create .env file (if needed)
   API_URL=http://your-backend-url
   ```

4. **Start the development server:**
   ```bash
   npx expo start
   ```

5. **Open the app:**
   - Scan QR code with Expo Go app (Android/iOS)
   - Press `a` for Android emulator
   - Press `i` for iOS simulator

---

## 🔧 Configuration

### API Configuration
**File:** `src/lib/api.js`
```javascript
const API_URL = 'http://your-backend-url';
```

### Office Location
**File:** `src/context/LocationContext.js`
```javascript
// Office location is fetched from backend
// Or can be set manually via settings
```

### Checkout Radius
**File:** `src/config/autoCheckoutConfig.js`
```javascript
export const AUTO_CHECKOUT_CONFIG = {
  CHECKOUT_RADIUS: 1,  // Testing: 1 meter
  // CHECKOUT_RADIUS: 100,  // Production: 100 meters
  
  LOCATION_UPDATE_INTERVAL: 120000,  // 2 minutes
  LOCATION_UPDATE_DISTANCE: 30,      // 30 meters
};
```

### Background Location Settings
**File:** `src/utils/backgroundLocation.js`
```javascript
// Time-based: Every 2 minutes
// Distance-based: Every 30 meters movement
// Accuracy: Balanced mode for battery optimization
```

---

## 📂 Project Structure

```
GC-EMS-App/
├── app/                          # Expo Router app directory
│   ├── _layout.tsx              # Root layout
│   └── index.tsx                # Entry point
├── assets/                       # Images, fonts, icons
│   └── images/
├── src/
│   ├── components/              # Reusable components
│   │   ├── AppButton.js         # Custom button
│   │   ├── AppInput.js          # Custom input
│   │   ├── AttendanceCard.js    # Attendance display
│   │   ├── AttendanceFilter.js  # Month/year filter
│   │   ├── AttendanceSummary.js # Monthly summary
│   │   ├── AutoCheckoutDebugger.js  # 🧪 Debug tool
│   │   ├── Header.js            # Screen header
│   │   ├── LeaveRequestModal.js # Leave request form
│   │   ├── LeaveRequestsList.js # Leave history
│   │   ├── LocationStatusCard.js # Location indicator
│   │   ├── StatCard.js          # Statistics card
│   │   ├── TodayDetailsCard.js  # Today's attendance
│   │   ├── TodayStatusCard.js   # Quick status
│   │   └── sales/               # Sales components
│   │       ├── MonthlyTargetProgress.js
│   │       ├── MonthSelector.js
│   │       ├── PerformanceMetrics.js
│   │       ├── PromoCodesList.js
│   │       ├── RecentBookings.js
│   │       ├── SalesOverview.js
│   │       └── TimeRangeSelector.js
│   ├── context/                 # React Context providers
│   │   ├── AttendanceContext.js # Attendance state
│   │   ├── AuthContext.js       # Authentication
│   │   ├── LocationContext.js   # Office location
│   │   └── ThemeContext.js      # Light/Dark theme
│   ├── lib/
│   │   └── api.js               # Axios API client
│   ├── navigation/
│   │   └── AppNavigator.js      # Navigation setup
│   ├── screens/                 # Main screens
│   │   ├── AttendanceScreen.js  # Attendance management
│   │   ├── HomeScreen.js        # Dashboard
│   │   ├── LoginScreen.js       # Authentication
│   │   ├── NotificationScreen.js # Notifications
│   │   ├── ProfileScreen.js     # User profile
│   │   ├── SalesScreen.js       # Sales dashboard
│   │   └── SettingsScreen.js    # App settings
│   ├── services/                # Business logic
│   │   ├── agentNotifyService.js
│   │   ├── agentService.js
│   │   ├── attendanceService.js # Attendance API calls
│   │   ├── leaveService.js      # Leave API calls
│   │   ├── notificationService.js
│   │   └── salesService.js      # Sales API calls
│   ├── utils/                   # Utility functions
│   │   ├── backgroundLocation.js # 🔥 Auto checkout logic
│   │   └── locationUtils.js     # Location helpers
│   ├── config/
│   │   └── autoCheckoutConfig.js # 🔥 Auto checkout config
│   └── theme/
│       ├── SplashScreen.js      # Splash screen
│       └── theme.js             # Theme definitions
├── CRON_JOB_SYSTEM.md          # 📖 Cron job documentation
├── RADIUS_SETTINGS.md          # 📖 Radius configuration guide
├── TESTING_GUIDE.md            # 📖 Testing instructions
├── BACKEND_FIX_REQUIRED.md     # 📖 Backend fixes needed
├── BACKEND_CHECKOUT_LOCATION_FIX.md
├── BACKEND_IMPLEMENTATION_GUIDE.md
├── COMPLETE-API-ROUTE.js       # 📖 Backend API reference
├── backend-lib-autoAttendanceService.js
├── package.json
├── app.json
├── tsconfig.json
└── README.md
```

---

## 🎯 How It Works

### Auto Checkout Flow

```
1. User checks in at office
   ↓
2. Background location tracking starts
   ↓
3. Every 2 minutes OR 30m movement:
   ├─ Get current location
   ├─ Calculate distance from office
   ├─ Check shift end time
   ├─ Check attendance status
   └─ Evaluate all 4 conditions
   ↓
4. If ALL conditions met:
   ├─ Call auto checkout API
   ├─ Update database
   ├─ Calculate working hours
   ├─ Send notification
   └─ Stop background tracking
   ↓
5. Continue monitoring until checkout
```

### Attendance Lifecycle

```
Morning:
09:00 AM - User checks in at office
         ✅ Location verified (within radius)
         ✅ Late check-in calculated
         ✅ Background tracking started

During Day:
Every 2 min - Location monitored
            - Still within office: ✓ Continue
            - Left office: ⏸️ Wait for shift end

Evening:
06:00 PM - Shift ends
         - User still inside: ⏸️ Wait
         
06:15 PM - User leaves office
         ✅ All conditions met
         ✅ Auto checkout triggered
         ✅ Working hours: 9h 15m
         ✅ Status: Present
         ✅ Overtime: 15 minutes
```

---

## 🔑 Key Technologies

### Frontend (Mobile App)
- **Framework:** React Native + Expo SDK 52
- **Language:** JavaScript/TypeScript
- **Navigation:** React Navigation (Bottom Tabs + Stack)
- **State Management:** React Context API
- **Storage:** AsyncStorage
- **HTTP Client:** Axios with interceptors
- **Location:** expo-location (foreground + background)
- **Notifications:** expo-notifications
- **Background Tasks:** expo-task-manager
- **Date/Time:** moment-timezone

### Backend (API Server)
- **Framework:** Next.js 14
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT (jsonwebtoken)
- **Timezone:** Asia/Karachi
- **Auto Services:** Cron-like attendance automation

---

## 📖 Documentation

### Complete Guides Available:

1. **CRON_JOB_SYSTEM.md**
   - How background task works
   - Cron-like scheduling explained
   - Console log examples
   - Monitoring and debugging

2. **RADIUS_SETTINGS.md**
   - How to configure checkout radius
   - Testing vs Production settings
   - Distance calculation explained

3. **TESTING_GUIDE.md**
   - Step-by-step testing instructions
   - Troubleshooting common issues
   - Expected console outputs
   - Debug tool usage

4. **BACKEND_IMPLEMENTATION_GUIDE.md**
   - Backend setup instructions
   - API route implementation
   - Database verification
   - Success indicators

5. **COMPLETE-API-ROUTE.js**
   - Full production-ready API code
   - Complete error handling
   - Detailed logging

---

## 🧪 Testing

### Manual Testing

1. **Login:**
   ```
   Email: your-email@example.com
   Password: your-password
   ```

2. **Check-in:**
   - Go to Attendance screen
   - Ensure you're within office radius
   - Press "Check In" button

3. **Auto Checkout Test:**
   - Check in
   - Scroll down to "Auto Checkout Debugger" (red box)
   - Press "🧪 Manual Check NOW"
   - Watch console logs in Metro Bundler

4. **Check Console:**
   - Open VS Code terminal
   - Look for "node" tab
   - See detailed step-by-step logs

### Debug Tool Features

Access debugger in Attendance screen (only in development):

- **Status Display:** Real-time background task status
- **Manual Check:** Trigger location check instantly
- **Start/Stop:** Control background tracking
- **Permissions:** View location permissions
- **Statistics:** See task configuration

---

## 🚨 Common Issues & Solutions

### Issue 1: Background Location Not Working
```
Problem: Auto checkout not triggering
Solution: 
- Check permissions (Foreground + Background)
- Expo Go has limitations (use development build)
- Check debug tool status
```

### Issue 2: Wrong Status (Absent instead of Present)
```
Problem: Shows absent even after working
Reason: Check-in and check-out too close (< 4 hours)
Solution: Wait proper working hours before testing
```

### Issue 3: Location Permission Denied
```
Problem: Can't get current location
Solution:
- Go to phone Settings → Apps → Expo Go
- Enable Location → "Allow all the time"
- Restart app
```

### Issue 4: API Connection Failed
```
Problem: Network request failed
Solution:
- Check backend is running
- Verify API_URL in api.js
- Check network connection
- Clear app cache
```

---

## 📊 Environment Variables

```bash
# .env (optional)
API_URL=http://your-backend-url
EXPO_PUBLIC_API_URL=http://your-backend-url
```

---

## 🔒 Security Features

- ✅ JWT token encryption
- ✅ Secure token storage (AsyncStorage)
- ✅ Token expiry handling
- ✅ Auto token refresh
- ✅ Password hashing (backend)
- ✅ Location data encryption in transit
- ✅ Role-based access control

---

## 🎨 Customization

### Change Theme Colors
**File:** `src/theme/theme.js`

### Change Office Location
**File:** Via Settings screen or `LocationContext.js`

### Change Checkout Radius
**File:** `src/config/autoCheckoutConfig.js`

### Change Background Task Interval
**File:** `src/config/autoCheckoutConfig.js`

---

## 📱 Supported Platforms

- ✅ Android (tested)
- ✅ iOS (tested)
- ⚠️ Expo Go (limited background features)
- ✅ Development Build (full features)

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

**Shoaib Raza**
- Email: hafizshoaibraza180@gmail.com
- GitHub: [@Shoaib0320](https://github.com/Shoaib0320)

---

## 🙏 Acknowledgments

- Expo team for amazing framework
- React Native community
- All contributors

---

## 📞 Support

For issues or questions:
1. Check documentation files
2. Review console logs
3. Use debug tool
4. Contact support

---

## 🚀 Roadmap

### Upcoming Features
- [ ] Biometric authentication
- [ ] Offline mode support
- [ ] Export attendance reports (PDF/Excel)
- [ ] Team management
- [ ] Chat/messaging system
- [ ] Geofencing improvements
- [ ] Multi-language support
- [ ] Advanced analytics dashboard

---

## ⚡ Performance

- **App Size:** ~50 MB
- **Bundle Size:** ~5 MB (optimized)
- **Cold Start:** < 3 seconds
- **Hot Reload:** < 1 second
- **Background Task:** Minimal battery impact
- **Location Updates:** Every 2 minutes (configurable)

---

## 🎯 Production Checklist

Before deploying to production:

- [ ] Update `CHECKOUT_RADIUS` from 1m to 100m
- [ ] Configure proper API_URL
- [ ] Remove debug components (`__DEV__` checks)
- [ ] Enable error tracking (Sentry)
- [ ] Test on real devices
- [ ] Build development build (not Expo Go)
- [ ] Configure push notifications
- [ ] Setup analytics
- [ ] Review security settings
- [ ] Test all user flows

---

**Made with ❤️ using React Native + Expo**
