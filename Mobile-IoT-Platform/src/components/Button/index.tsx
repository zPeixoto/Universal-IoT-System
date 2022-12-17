import React from 'react';
import { TouchableOpacityProps } from 'react-native';
import { Container, ButtonText } from './styles';

interface ButtonProps extends TouchableOpacityProps{
  text: string;
}

const Button = (({ text, ...rest }: ButtonProps) => (
  <Container {...rest}>
    <ButtonText>{text}</ButtonText>
  </Container>
));

export default Button;
