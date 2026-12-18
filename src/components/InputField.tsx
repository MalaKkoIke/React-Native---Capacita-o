import { useState } from 'react';
import { View, Text, TextInput } from 'react-native';
import type { TextInputProps } from 'react-native';
import { inputFieldStyles as styles } from '../styles/input-field-styles';

type InputFieldProps = {
  label: string;
  placeholder: string;
  keyboardType?: TextInputProps['keyboardType'];
  maxLength?: number;
  editable?: boolean;
  secureTextEntry?: boolean;
  value: string;
  onChangeText: (texto: string) => void;
  error?: string;

};

export function InputField(props: InputFieldProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{props.label}</Text>

      <TextInput
        value={props.value}
        editable={props.editable}
        onChangeText={props.onChangeText}
        accessibilityLabel={props.label}
        placeholder={props.placeholder}
        placeholderTextColor="#87978D"
        keyboardType={props.keyboardType}
        maxLength={props.maxLength}
        secureTextEntry={props.secureTextEntry}
        autoCapitalize="none"
        autoCorrect={false}
        style={[
          styles.input,
          isFocused ? styles.inputFocused : null,
          props.error ? styles.inputError : null,
        ]}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        />
        
        {props.error ? (
        <Text style={styles.errorText}>{props.error}</Text>
      ) : null}
    </View>
  );
}

