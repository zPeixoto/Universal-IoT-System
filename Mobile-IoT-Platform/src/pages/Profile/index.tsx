import React, { useState, useRef, useContext } from 'react';
import { StyleSheet, ScrollView, TextInput, Modal, View, TouchableOpacity } from 'react-native';

import ImagePicker from 'react-native-image-crop-picker';

import { Context as UserContext } from '../../context/UserContext';

import Input from '../../components/Input';
import Button from '../../components/Button';

import { Container, Title, ButtonContainer, UserAvatarButton, UserAvatar, ErrorMessage } from './styles';

const Profile = () => {
  const { state, profile, profileValidationData, updateAvatar } = useContext(UserContext);

  const emailRef = useRef<TextInput>(null);
  const newPasswordRef = useRef<TextInput>(null);
  const confirmPasswordRef = useRef<TextInput>(null);

  const [name, setName] = useState(state.user_name);
  const [email, setEmail] = useState(state.user_email);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showModalDataValidate, setShowModalDataValidate] = useState(false);
  const [showModalSelectAvatar, setShowModalSelectAvatar] = useState(false);

  const handleLoadAvatar = () => {

    ImagePicker.openPicker({
      width: 300,
      height: 400,
      cropping: true
    }).then(image => {
      updateAvatar({ image, sessionToken: state.session_token })
    }).catch(err => {
      if (err.code !== 'E_PICKER_CANCELLED') {
        console.log(err);
        alert('Um problema ocorreu ao tentar obter a imagem/vídeo que você selecionou. Por favor, tente novamente');
      }
    });
    setShowModalSelectAvatar(false);
  }

  const handleTakePhoto = () => {
    ImagePicker.openCamera({
      width: 300,
      height: 400,
      cropping: true,
    }).then(image => {
      updateAvatar({ image, sessionToken: state.session_token })
    }).catch(err => {
      if (err.code !== 'E_PICKER_CANCELLED') {
        console.log(err);
        alert('Um problema ocorreu ao tentar obter a imagem/vídeo que você selecionou. Por favor, tente novamente');
      }
    });
    setShowModalSelectAvatar(false);
  }

  const submitProfile = ({ name, email, password, newPassword, confirmPassword, sessionToken } : { name: string, email: string, password: string, newPassword: string, confirmPassword: string, sessionToken: string }) => {
    profile({ name, email, password, newPassword, confirmPassword, sessionToken }) ? setShowModalDataValidate(true) : null;
  }

  const ModalPoupDataValidate = ({ visible }: { visible: boolean }) => {
    const [password, setPassword] = useState('');

    return(
    <Modal statusBarTranslucent animationType="slide" transparent visible={visible}>
      <View style={styles.modalBackGround}>
        <View style={styles.modalContainer}>
        <Title>Introduza a atual senha para confirmar as suas escolhas</Title>
        <Input
          secureTextEntry
          name="old_password"
          icon="lock"
          returnKeyType="send"
          value={password}
          placeholder="Atual Senha"
          onChangeText={(newval) => setPassword(newval)}
          onSubmitEditing={() => {}}
        />
        <ButtonContainer>
          <Button style={{width: 120}} text="Sim" onPress={() => {
            submitProfile({ name, email, password, newPassword, confirmPassword, sessionToken: state.session_token })
            setShowModalDataValidate(false);
            }} />
          <Button style={{width: 120}} text="Cancelar" onPress={() => { setShowModalDataValidate(false); }} />
        </ButtonContainer>
        </View>
      </View>
    </Modal>
    )
  }

  const ModalPoupSelectAvatar = ({ visible }: { visible: boolean }) => {
    return(
    <Modal statusBarTranslucent animationType="slide" transparent visible={visible}>
      <View style={styles.modalBackGround}>
        <View style={styles.modalContainer}>
        <Title>Selecione uma das opções:</Title>
        <ButtonContainer style={{flexDirection: "column"}}>
          <Button text="Carregar foto" onPress={() => handleLoadAvatar()}/>
          <Button text="Tirar foto" onPress={() => handleTakePhoto()}/>
          <Button text="Voltar" style={{backgroundColor: "#ebad00"}} onPress={() => setShowModalSelectAvatar(false)}/>
        </ButtonContainer>
        </View>
      </View>
    </Modal>
    )
  }


  const validate = async () => {
    await profileValidationData({ name, email, newPassword, confirmPassword }) ? setShowModalDataValidate(true) : null;
  }

  return (
    <>
      <ScrollView contentContainerStyle={{ flex: 1 }}>
        <Container>

          <ModalPoupDataValidate visible={showModalDataValidate}/>
          <ModalPoupSelectAvatar visible={showModalSelectAvatar}/>

          <UserAvatarButton onPress={() => setShowModalSelectAvatar(true)}>
            <UserAvatar source={{ uri: state.avatar_url}} />
          </UserAvatarButton>

          <Input
            defaultValue={state.user_name}
            autoCapitalize="words"
            name="name"
            icon="user"
            placeholder="Nome"
            returnKeyType="next"
            onChangeText={(newval) => setName(newval)}
            value={name}
            onSubmitEditing={() => emailRef.current?.focus()}
            isErrored={state.nameError}
          />
          {state.nameError ? <ErrorMessage>{state.nameError}</ErrorMessage> : null}
          <Input
            defaultValue={state.user_email}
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
            onSubmitEditing={() => newPasswordRef.current?.focus()}
            isErrored={state.emailError}
          />
          {state.emailError ? <ErrorMessage>{state.emailError}</ErrorMessage> : null}

          <Input
            secureTextEntry
            name="password"
            icon="lock"
            placeholder="Nova Senha"
            returnKeyType="next"
            onChangeText={(newval) => setNewPassword(newval)}
            value={newPassword}
            ref={newPasswordRef}
            onSubmitEditing={() => confirmPasswordRef.current?.focus()}
            isErrored={state.passwordError}
          />

          <Input
            secureTextEntry
            name="password_confirmation"
            icon="lock"
            placeholder="Confirmar Senha"
            returnKeyType="send"
            onChangeText={(newval) => setConfirmPassword(newval)}
            value={confirmPassword}
            ref={confirmPasswordRef}
            onSubmitEditing={() => profileValidationData({ name, email, newPassword, confirmPassword }) ? setShowModalDataValidate(true) : null }
            isErrored={state.passwordError}
         />
          {state.passwordError ? <ErrorMessage>{state.passwordError}</ErrorMessage> : null}
          <Button text="Alterar dados" onPress={() => validate()}/>
        </Container>
      </ScrollView>
    </>
  );
};

const styles = StyleSheet.create({
  modalBackGround:{
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modalContainer: {
    width: '80%',
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderRadius: 20,
    elevation: 20
  }
})



export default Profile;
