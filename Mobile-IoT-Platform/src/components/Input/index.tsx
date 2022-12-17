import React, { useState, useRef, forwardRef } from 'react';

import { TextInputProps } from 'react-native';
import { Container, TextInput, Icon } from './styles';

interface InputProps extends TextInputProps {
  name: string;
  icon: string;
  value: string;
  isErrored?: string;
  containerStyle?: {};
}

interface InputRef {
  focus(): void;
}

interface InputValueReference {
  value: string;
}

const Input = forwardRef<InputRef, InputProps>(({ name, icon, value, isErrored, containerStyle = {}, ...rest }, ref) => {
  const inputValueRef = useRef<InputValueReference>({ value });

  const [isFocused, setIsFocused] = useState(false);
  const [isFilled, setIsFilled] = useState(false);

  inputValueRef.current.value = value;

  const handleInputFocus = () => {
    setIsFocused(true);
  };

  const handleInputBlur = () => {
    setIsFocused(false);

    if (inputValueRef.current.value) {
      setIsFilled(true);
    } else {
      setIsFilled(false);
    }
  };

  return (
    <Container style={containerStyle} isFocused={isFocused} isErrored={!!isErrored}>
      <Icon name={icon} size={20} color={isFocused || isFilled ? '#FFD302' : '#ffff'} />
      <TextInput
        ref={ref}
        placeholderTextColor="#FFF9"
        onFocus={() => handleInputFocus()} // When an input field gets focus
        onBlur={() => handleInputBlur()} // When a user leaves an input field
        {...rest}
      />
    </Container>
  );
});

export default Input;
