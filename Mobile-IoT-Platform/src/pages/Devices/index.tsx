import React, { useState, useContext, useEffect } from 'react';
import { TouchableOpacity, Modal } from 'react-native';
import { RefreshSessionToken } from '../../utils/refreshTokenUtils';
import { Context as UserContext } from '../../context/UserContext';
import { Context as DeviceContext } from '../../context/DeviceContext';

import Loading from '../../pages/Loading';

import Button from '../../components/Button';

import {
  Container,
  DeviceList,
  DeviceImage,
  DeviceContainer,
  DeviceName,
  DeviceAddButton,
  ButtonText,
  Icon,
  ButtonContainer,
  Title,
  ModalBackground,
  ModalContainer
} from './styles';

import deviceImg from '../../assets/device.jpg';

const Devices = ({ navigation } : { navigation: any }) => {
  const [ isLoading, setIsLoading ] = useState(true);
  const [ showModal, setShowModal ] = useState(false);

  const deviceContext = useContext(DeviceContext);
  const userContext = useContext(UserContext);

  const loadDevices = async () => {
    console.log(userContext.state.user_id);
    await deviceContext.getDevices(userContext.state.user_id, userContext.state.session_token);
  }

  const isTokenInvalid = async () => {
    if(deviceContext.state.errorMessage == "Invalid JWT token"){
      try {
        const response = await RefreshSessionToken(userContext.state.refresh_token.id);
        console.log(response.data);
        await userContext.setNewTokens(response.data);
      } catch (error) {
        await userContext.signout();
      }
    }
  }

  useEffect(() => {
    loadDevices();

    const myinterval = setTimeout(() => {
      setIsLoading(false);
    }, 500);

    return () => {
      clearInterval(myinterval);
    }
  },[]);

  useEffect(() => {
    isTokenInvalid();
  },[deviceContext.state.errorMessage])

  // 3º - Testar Serial device -> user (1º) e user -> device (2º)

  // useEffect(() => {

  // },[userContext.state.session_token])

  // Apagar?
  // const submitProfile = (deviceId: any, session_token: any) => {
  //   deviceContext.unlinkDevice(deviceId, session_token) ? setShowModal(true) : null;
  // }

  if(isLoading){
    return <Loading/>;
  }

  const ModalPopup = ({ visible, device }: { visible: boolean, device: any }) => {
    return(
    <Modal statusBarTranslucent animationType="slide" transparent visible={visible}>
      <ModalBackground>
        <ModalContainer>
          <Title>Tem a certeza que deseja desassociar este dispositivo à sua conta?</Title>
          <ButtonContainer>
            <Button style={{width: 120}} text="Sim" onPress={() => {
              deviceContext.unlinkDevice(device.id, userContext.state.session_token)
              setShowModal(false);
              }} />
            <Button style={{width: 120}} text="Cancelar" onPress={() => { setShowModal(false); }} />
          </ButtonContainer>
        </ModalContainer>
      </ModalBackground>
    </Modal>
    )
  }

  return (
    <Container>
      <DeviceList data={deviceContext.state.devices} keyExtractor={device => device.id} renderItem={({ item: device }) => (
        <DeviceContainer>
          <ModalPopup visible={showModal} device={device}/>
          <DeviceImage source={deviceImg}/>
          <DeviceName>{device.id}</DeviceName>
          <TouchableOpacity onPress={() => { setShowModal(true) }}>
            <Icon name="trash-2" size={24} />
          </TouchableOpacity>
        </DeviceContainer>
      )}/>
      <DeviceAddButton onPress={() => { navigation.navigate("AddDevices") }}>
        <ButtonText>+</ButtonText>
      </DeviceAddButton>
    </Container>
  );
};

export default Devices;
