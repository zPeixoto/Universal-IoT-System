import React, { useState, useRef, useContext } from 'react';
import { Image, ScrollView, TextInput } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';

import { Context as UserContext } from '../../context/UserContext';

import Input from '../../components/Input';
import Button from '../../components/Button';

import logoImg from '../../assets/logo.jpg';

import { Container, BackToSignIn, BackToSignInText, Title } from './styles';

const SignUp = ({ navigation } : { navigation: any }) => {

  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const { state, signup } = useContext(UserContext);

  return (
    <>
      <ScrollView contentContainerStyle={{ flex: 1 }}>
        <Container>
          <Image source={logoImg} style={{width: 200, height: 200 }} />
          <Title>Sist. Univ. Aquisição, Process. e Monitor. de Variáveis Sensoriais</Title>
          <Input
            autoCapitalize="words"
            name="name"
            icon="user"
            placeholder="Nome"
            returnKeyType="next"
            onChangeText={(newval) => setName(newval)}
            value={name}
            onSubmitEditing={() => emailRef.current?.focus()}
          />
          <Input
            keyboardType="email-address"
            autoCorrect={false}
            autoCapitalize="none"
            name="email"
            icon="mail"
            placeholder="E-mail"
            returnKeyType="next"
            onChangeText={(newval) => setEmail(newval)}
            value={email}
            ref={emailRef}
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
          <Input
            secureTextEntry
            name="password"
            icon="lock"
            placeholder="Senha"
            returnKeyType="send"
            onChangeText={(newval) => setPassword(newval)}
            value={password}
            ref={passwordRef}
            onSubmitEditing={() => signup({ name, email, password, navigation })}
          />
          <Button text="Regista-te" onPress={() => signup({ name, email, password, navigation })}/>
        </Container>
      </ScrollView>

      <BackToSignIn
        onPress={() => {
          navigation.navigate('SignIn');
        }}
      >
        <Icon name="arrow-left" size={20} color="#0047AB" />
        <BackToSignInText>Iniciar Sessão</BackToSignInText>
      </BackToSignIn>
    </>
  );
};

export default SignUp;
