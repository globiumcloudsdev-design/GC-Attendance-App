// import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
// import { Ionicons } from '@expo/vector-icons';

// const MonthSelector = ({ currentMonth, onMonthChange, theme }) => {
//   const months = [
//     'January', 'February', 'March', 'April', 'May', 'June',
//     'July', 'August', 'September', 'October', 'November', 'December'
//   ];

//   const currentDate = new Date();
//   const currentYear = currentDate.getFullYear();
  
//   const [month, year] = currentMonth.split(' ');
//   const currentMonthIndex = months.indexOf(month);
//   const displayYear = year || currentYear;

//   const navigateMonth = (direction) => {
//     let newMonthIndex = currentMonthIndex + direction;
//     let newYear = displayYear;

//     if (newMonthIndex < 0) {
//       newMonthIndex = 11;
//       newYear--;
//     } else if (newMonthIndex > 11) {
//       newMonthIndex = 0;
//       newYear++;
//     }

//     onMonthChange(`${months[newMonthIndex]} ${newYear}`);
//   };

//   const getCurrentMonthData = () => {
//     return `${months[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
//   };

//   const isCurrentMonth = currentMonth === getCurrentMonthData();

//   return (
//     <View style={styles.container}>
//       <View style={styles.selector}>
//         <TouchableOpacity 
//           onPress={() => navigateMonth(-1)}
//           style={[styles.navButton, { backgroundColor: theme.colors.surface }]}
//         >
//           <Ionicons name="chevron-back" size={20} color={theme.colors.primary} />
//         </TouchableOpacity>

//         <View style={styles.monthDisplay}>
//           <Text style={[styles.monthText, { color: theme.colors.text }]}>
//             {month} {displayYear}
//           </Text>
//           {isCurrentMonth && (
//             <Text style={[styles.currentText, { color: theme.colors.primary }]}>
//               Current
//             </Text>
//           )}
//         </View>

//         <TouchableOpacity 
//           onPress={() => navigateMonth(1)}
//           style={[styles.navButton, { backgroundColor: theme.colors.surface }]}
//         >
//           <Ionicons name="chevron-forward" size={20} color={theme.colors.primary} />
//         </TouchableOpacity>
//       </View>

//       <TouchableOpacity 
//         onPress={() => onMonthChange(getCurrentMonthData())}
//         style={[styles.currentButton, { backgroundColor: theme.colors.primary }]}
//       >
//         <Text style={[styles.currentButtonText, { color: theme.colors.surface }]}>
//           Current Month
//         </Text>
//       </TouchableOpacity>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     marginBottom: 16,
//   },
//   selector: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     marginBottom: 12,
//   },
//   navButton: {
//     padding: 12,
//     borderRadius: 8,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   monthDisplay: {
//     alignItems: 'center',
//     flex: 1,
//   },
//   monthText: {
//     fontSize: 18,
//     fontWeight: 'bold',
//   },
//   currentText: {
//     fontSize: 12,
//     marginTop: 2,
//   },
//   currentButton: {
//     paddingVertical: 8,
//     paddingHorizontal: 16,
//     borderRadius: 20,
//     alignSelf: 'center',
//   },
//   currentButtonText: {
//     fontSize: 14,
//     fontWeight: '500',
//   },
// });

// export default MonthSelector;

import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';

const MonthSelector = ({ currentMonth, onMonthChange, theme }) => {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const today = new Date();
  const todayMonthName = months[today.getMonth()];
  const todayYear = today.getFullYear();
  const todayFormatted = `${todayMonthName} ${todayYear}`;

  const [month, year] = currentMonth.split(' ');
  const selectedMonthIndex = months.indexOf(month);
  const selectedYear = Number(year);

  // ✔ Disable next button if user is already on current month
  const isNextDisabled = currentMonth === todayFormatted;

  const navigateMonth = (direction) => {
    // ⛔ Stop going to future months
    if (direction === 1 && isNextDisabled) return;

    let newMonthIndex = selectedMonthIndex + direction;
    let newYear = selectedYear;

    if (newMonthIndex < 0) {
      newMonthIndex = 11;
      newYear--;
    } else if (newMonthIndex > 11) {
      newMonthIndex = 0;
      newYear++;
    }

    onMonthChange(`${months[newMonthIndex]} ${newYear}`);
  };

  return (
    <View style={styles.container}>
      <View style={styles.selector}>
        
        {/* ⬅ Previous */}
        <TouchableOpacity
          onPress={() => navigateMonth(-1)}
          style={[styles.navButton, { backgroundColor: theme.colors.surface }]}
        >
          <Ionicons name="chevron-back" size={20} color={theme.colors.primary} />
        </TouchableOpacity>

        {/* Center Month */}
        <View style={styles.monthDisplay}>
          <Text style={[styles.monthText, { color: theme.colors.text }]}>
            {month} {selectedYear}
          </Text>

          {currentMonth === todayFormatted && (
            <Text style={[styles.currentText, { color: theme.colors.primary }]}>
              Current
            </Text>
          )}
        </View>

        {/* ➡ Next */}
        <TouchableOpacity
          disabled={isNextDisabled}
          onPress={() => navigateMonth(1)}
          style={[
            styles.navButton,
            {
              backgroundColor: theme.colors.surface,
              opacity: isNextDisabled ? 0.3 : 1,
            },
          ]}
        >
          <Ionicons name="chevron-forward" size={20} color={theme.colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Current Month Button */}
      <TouchableOpacity
        onPress={() => onMonthChange(todayFormatted)}
        style={[styles.currentButton, { backgroundColor: theme.colors.primary }]}
      >
        <Text style={[styles.currentButtonText, { color: theme.colors.surface }]}>
          Current Month
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  navButton: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthDisplay: {
    alignItems: 'center',
    flex: 1,
  },
  monthText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  currentText: {
    fontSize: 12,
    marginTop: 2,
  },
  currentButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: 'center',
  },
  currentButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
});

export default MonthSelector;
