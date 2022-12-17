import React, { useRef, useState, useContext, useEffect } from 'react';
import { Image, ScrollView, TextInput } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';

import Input from '../../components/Input';
import Button from '../../components/Button';

import { Context as UserContext } from '../../context/UserContext';

import logoImg from '../../assets/logo.jpg';

import {
  Container,
  CreateAccountButton,
  CreateAccountButtonText,
  ForgotPassword,
  ForgotPasswordText,
  Title,
  ErrorMessage,
} from './styles';


const SignIn = ({ navigation } : { navigation: any }) => {
  const passwordRef = useRef<TextInput>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const { state, signin, clearErrorMessage } = useContext(UserContext);

  useEffect(() => clearErrorMessage(), [state.errorMessage])

  return (
    <>
      <ScrollView contentContainerStyle={{ flex: 1 }}>
        <Container>
          <Image source={logoImg} style={{width: 220, height: 220 }}/>
          <Title>Universidade Lusíada</Title>

          <Input
            autoCorrect={false}
            autoCapitalize="none"
            name="email"
            keyboardType="email-address"
            icon="mail"
            placeholder="E-mail"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            onChangeText={(val) => setEmail(val)}
            value={email}
            isErrored={state.emailError}
          />
          {state.emailError ? <ErrorMessage>{state.emailError}</ErrorMessage> : null}
          <Input
            name="password"
            icon="lock"
            placeholder="Senha"
            secureTextEntry
            returnKeyType="send"
            ref={passwordRef}
            onSubmitEditing={() => signin({ email, password })}
            onChangeText={(val) => setPassword(val)}
            value={password}
            isErrored={state.passwordError}
          />
          {state.passwordError ? <ErrorMessage>{state.passwordError}</ErrorMessage> : null}
          <Button text="Iniciar sessão" onPress={() => signin({ email, password })} />
          {state.errorMessage ? alert(state.errorMessage) : null}
          <ForgotPassword onPress={() => {}}>
            <ForgotPasswordText>Não sabe a sua senha?</ForgotPasswordText>
          </ForgotPassword>
        </Container>
      </ScrollView>

      <CreateAccountButton
        onPress={() => {
          navigation.navigate('SignUp');
        }}
      >
        <Icon name="log-in" size={20} color="#0047AB" />
        <CreateAccountButtonText>Criar uma conta</CreateAccountButtonText>
      </CreateAccountButton>
    </>
  );
};

export default SignIn;
