// import { useContext } from 'react';
// import { StyleSheet, TextInput, View } from 'react-native';
// import { ThemeContext } from '../context/ThemeContext';

// const AppInput = ({ placeholder, value, onChangeText, secureTextEntry = false, style }) => {
//   const { theme } = useContext(ThemeContext);

//   return (
//     <View style={[styles.container, { borderColor: theme.colors.border }, style]}>
//       <TextInput
//         style={[styles.input, { color: theme.colors.text, backgroundColor: theme.colors.surface }]}
//         placeholder={placeholder}
//         placeholderTextColor={theme.colors.textSecondary}
//         value={value}
//         onChangeText={onChangeText}
//         secureTextEntry={secureTextEntry}
//       />
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     borderWidth: 1,
//     borderRadius: 8,
//     marginVertical: 8,
//   },
//   input: {
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     fontSize: 16,
//   },
// });

// export default AppInput;





import { useContext, useState } from 'react';
import { StyleSheet, TextInput, View, TouchableOpacity } from 'react-native';
import { ThemeContext } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

const AppInput = ({
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  icon,
  style,
  ...rest
}) => {
  const { theme } = useContext(ThemeContext);

  const [hide, setHide] = useState(secureTextEntry);

  return (
    <View
      style={[
        styles.container,
        { borderColor: theme.colors.border },
        style,
      ]}
    >
      {/* 🔒 Left Icon (same as your old UI) */}
      {icon && (
        <Ionicons
          name={icon}
          size={22}
          color={theme.colors.textSecondary}
          style={styles.leftIcon}
        />
      )}

      {/* Input Field */}
      <TextInput
        style={[
          styles.input,
          {
            color: theme.colors.text,
            backgroundColor: theme.colors.surface,
            marginLeft: icon ? 8 : 0,
          },
        ]}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textSecondary}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={hide}
        {...rest}
      />

      {/* 👁 Eye Toggle (only if password field) */}
      {secureTextEntry && (
        <TouchableOpacity
          style={styles.eyeButton}
          onPress={() => setHide(!hide)}
        >
          <Ionicons
            name={hide ? "eye-off-outline" : "eye-outline"}
            size={22}
            color={theme.colors.textSecondary}
          />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 8,
    marginVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 10,
    paddingLeft: 10,
  },
  leftIcon: {
    marginRight: 4,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
  },
  eyeButton: {
    paddingHorizontal: 6,
  },
});

export default AppInput;
